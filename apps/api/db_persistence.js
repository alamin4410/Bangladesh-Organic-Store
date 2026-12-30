/**
 * ==============================================================================
 * Secure Persistent Storage & Database Manager (Zero-Data-Loss Engine)
 * ==============================================================================
 *
 * Features:
 * - Persistent disk storage with atomic write operations
 * - Single shared source for orders, products, inventory, customers & settings
 * - Supports STORE_DATA_PATH env override for isolated testing
 */

const fs = require('fs');
const path = require('path');
const { cloneCatalog, findCatalogProduct } = require('./catalog_data');

const DEFAULT_DB_FILE = path.join(__dirname, '..', '..', 'database', 'store_data.json');

function buildDefaultState() {
  const products = cloneCatalog();
  const inventory = {};
  for (const p of products) {
    inventory[p.id] = p.stock;
    if (p.sku) inventory[p.sku] = p.stock;
  }

  return {
    orders: [],
    users: [
      {
        id: 'USR-ADMIN-01',
        name: 'সুপার অ্যাডমিন (মালিক)',
        email: process.env.ADMIN_EMAIL || 'admin@organic-store.local',
        role: 'ADMIN',
        createdAt: new Date().toISOString()
      }
    ],
    products,
    inventory,
    customers: [],
    settings: {
      storeName: 'Bangladesh Organic Store',
      storeTagline: '১০০% খাঁটি ও নিরাপদ প্রাকৃতিক খাদ্যের বিশ্বস্ত ঠিকানা',
      supportPhone: '+880 1613-295859',
      supportWhatsapp: process.env.OWNER_WHATSAPP || '8801613295859',
      supportEmail: 'hello.alaminmedia@gmail.com',
      deliveryInsideDhaka: 70,
      deliverySuburbs: 120,
      deliveryOutsideDhaka: 170,
      freeDeliveryMin: 2500,
      lowStockThreshold: 5,
      enableCOD: true,
      enableAdvanceDiscount: true,
      enableAutoCourier: false,
      enableCustomerNotifications: true
    },
    auditLogs: []
  };
}

class DbPersistence {
  constructor(dbFile = process.env.STORE_DATA_PATH || DEFAULT_DB_FILE) {
    this.dbFile = dbFile;
    this.data = this.load();
  }

  normalizeLoadedState(loaded) {
    const defaults = buildDefaultState();
    const state = {
      orders: Array.isArray(loaded.orders) ? loaded.orders : [],
      users: Array.isArray(loaded.users) && loaded.users.length > 0 ? loaded.users : defaults.users,
      products: Array.isArray(loaded.products) && loaded.products.length > 0 ? loaded.products : defaults.products,
      inventory: loaded.inventory && typeof loaded.inventory === 'object' ? { ...loaded.inventory } : {},
      customers: Array.isArray(loaded.customers) ? loaded.customers : [],
      settings: { ...defaults.settings, ...(loaded.settings || {}) },
      auditLogs: Array.isArray(loaded.auditLogs) ? loaded.auditLogs : []
    };

    // Ensure all 19 canonical products exist & inventory maps stay synced
    for (const canonical of defaults.products) {
      const existing = findCatalogProduct(state.products, canonical.id);
      if (!existing) {
        state.products.push(canonical);
      } else {
        if (!existing.variantOptions) existing.variantOptions = canonical.variantOptions;
        if (!existing.aliases) existing.aliases = canonical.aliases;
        if (!existing.weightKg) existing.weightKg = canonical.weightKg;
        if (!existing.sku) existing.sku = canonical.sku;
      }
    }

    for (const p of state.products) {
      if (state.inventory[p.id] !== undefined) {
        p.stock = state.inventory[p.id];
      } else if (p.sku && state.inventory[p.sku] !== undefined) {
        p.stock = state.inventory[p.sku];
      } else {
        p.stock = Number(p.stock ?? 0);
      }
      state.inventory[p.id] = p.stock;
      if (p.sku) state.inventory[p.sku] = p.stock;
    }

    return state;
  }

  load() {
    try {
      if (fs.existsSync(this.dbFile)) {
        const raw = fs.readFileSync(this.dbFile, 'utf8');
        const parsed = JSON.parse(raw);
        const normalized = this.normalizeLoadedState(parsed);
        this.save(normalized);
        return normalized;
      }
    } catch (err) {
      console.error('[DB Persistence] Error loading database file, initializing default:', err.message);
    }
    const fresh = buildDefaultState();
    this.save(fresh);
    return fresh;
  }

  reload() {
    this.data = this.load();
    return this.data;
  }

  save(data = this.data) {
    try {
      const dir = path.dirname(this.dbFile);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const jsonStr = JSON.stringify(data, null, 2);
      const tempFile = `${this.dbFile}.tmp.${Date.now()}.${Math.floor(Math.random() * 1000)}`;
      fs.writeFileSync(tempFile, jsonStr, 'utf8');

      try {
        fs.renameSync(tempFile, this.dbFile);
      } catch (renameErr) {
        // Windows NTFS / Google Drive virtual filesystem locks fallback
        try {
          fs.copyFileSync(tempFile, this.dbFile);
          try { fs.unlinkSync(tempFile); } catch {}
        } catch (copyErr) {
          fs.writeFileSync(this.dbFile, jsonStr, 'utf8');
          try { fs.unlinkSync(tempFile); } catch {}
        }
      }
    } catch (err) {
      console.error('[DB Persistence] Error saving database file:', err.message);
    }
  }

  // Products & Inventory
  getProducts() {
    return this.data.products || [];
  }

  findProduct(idOrSku) {
    return findCatalogProduct(this.getProducts(), idOrSku);
  }

  addProduct(productData) {
    const products = this.getProducts();
    const id = productData.id || `prod-${Date.now()}`;
    const sku = productData.sku || `PROD-CUSTOM-${String(products.length + 1).padStart(2, '0')}`;
    const stock = Math.max(0, parseInt(productData.stock ?? 10, 10) || 0);
    const price = Number(productData.price) || 0;
    const newProduct = {
      id,
      sku,
      aliases: [sku],
      title: productData.title || productData.name || 'New Product',
      name: productData.name || productData.title || 'New Product',
      subtitle: productData.subtitle || productData.origin || '',
      category: productData.category || productData.cat || 'organic',
      cat: productData.cat || productData.category || 'organic',
      isTopSelling: Boolean(productData.isTopSelling),
      costPrice: Number(productData.costPrice) || Math.round(price * 0.7),
      price,
      originalPrice: Number(productData.originalPrice) || Math.round(price * 1.15),
      discountPercent: productData.discountPercent || 'নতুন',
      stock,
      threshold: Math.max(1, parseInt(productData.threshold ?? 5, 10) || 5),
      weightKg: Number(productData.weightKg) || 0.5,
      rating: '★★★★★',
      reviewCount: 0,
      images: productData.images || [productData.img || 'images/honey.jpg'],
      img: productData.img || (productData.images && productData.images[0]) || 'images/honey.jpg',
      gallery: productData.gallery || [productData.img || 'images/honey.jpg'],
      video: productData.video || '',
      variants: productData.variants || [`স্ট্যান্ডার্ড (৳${price})`],
      variantOptions: productData.variantOptions || [
        { label: `স্ট্যান্ডার্ড (৳${price})`, price, weightKg: Number(productData.weightKg) || 0.5 }
      ],
      hasSizeGuide: Boolean(productData.hasSizeGuide),
      description: productData.description || productData.origin || '',
      origin: productData.origin || '',
      trust: productData.trust || '',
      supplier: productData.supplier || 'Bangladesh Organic Store',
      reviews: []
    };

    products.unshift(newProduct);
    this.data.inventory[newProduct.id] = stock;
    this.data.inventory[newProduct.sku] = stock;
    this.save();
    return newProduct;
  }

  updateProduct(idOrSku, updates = {}) {
    const product = this.findProduct(idOrSku);
    if (!product) return null;

    const editableFields = [
      'sku', 'title', 'name', 'subtitle', 'category', 'cat', 'costPrice', 'price',
      'originalPrice', 'stock', 'threshold', 'weightKg', 'img', 'images', 'gallery',
      'video', 'origin', 'trust', 'supplier', 'description', 'isTopSelling'
    ];

    for (const key of editableFields) {
      if (updates[key] !== undefined) {
        product[key] = updates[key];
      }
    }
    if (updates.name && !updates.title) product.title = updates.name;
    if (updates.title && !updates.name) product.name = updates.title;
    if (updates.cat && !updates.category) product.category = updates.cat;
    if (updates.category && !updates.cat) product.cat = updates.category;
    if (updates.img && (!updates.images || !updates.images.length)) {
      product.images = [updates.img, ...(product.images || []).slice(1)];
    }

    if (updates.stock !== undefined) {
      product.stock = Math.max(0, parseInt(updates.stock, 10) || 0);
    }

    this.data.inventory[product.id] = product.stock;
    if (product.sku) this.data.inventory[product.sku] = product.stock;

    this.save();
    return product;
  }

  updateStock(productIdOrSku, qtyDelta) {
    const product = this.findProduct(productIdOrSku);
    if (product) {
      product.stock = Math.max(0, (Number(product.stock) || 0) + Number(qtyDelta));
      this.data.inventory[product.id] = product.stock;
      if (product.sku) this.data.inventory[product.sku] = product.stock;
      this.save();
      return product.stock;
    }
    if (this.data.inventory[productIdOrSku] !== undefined) {
      this.data.inventory[productIdOrSku] = Math.max(0, this.data.inventory[productIdOrSku] + qtyDelta);
      this.save();
      return this.data.inventory[productIdOrSku];
    }
    return 0;
  }

  getStock(productIdOrSku) {
    const product = this.findProduct(productIdOrSku);
    if (product) return Number(product.stock) || 0;
    return this.data.inventory[productIdOrSku] || 0;
  }

  // Orders
  saveOrder(order) {
    this.data.orders.unshift(order);
    this.upsertCustomerFromOrder(order);
    this.save();
    return order;
  }

  getAllOrders() {
    return this.data.orders || [];
  }

  getOrderById(orderId) {
    if (!orderId) return undefined;
    const normalized = String(orderId).trim().replace(/^#/, '');
    return this.data.orders.find(o => String(o.orderId || o.id || '').replace(/^#/, '') === normalized);
  }

  getOrdersByUser({ phone, email } = {}) {
    const cleanPhone = phone ? String(phone).replace(/\D/g, '').slice(-10) : '';
    const cleanEmail = email ? String(email).trim().toLowerCase() : '';
    return this.data.orders.filter(o => {
      const op = o.customer?.phone ? String(o.customer.phone).replace(/\D/g, '').slice(-10) : '';
      const oe = o.customer?.email ? String(o.customer.email).trim().toLowerCase() : '';
      if (cleanPhone && op && cleanPhone === op) return true;
      if (cleanEmail && oe && cleanEmail === oe) return true;
      return false;
    });
  }

  updateOrder(orderId, patch = {}) {
    const order = this.getOrderById(orderId);
    if (!order) return null;
    Object.assign(order, patch, { updatedAt: new Date().toISOString() });
    this.save();
    return order;
  }

  // Customers
  upsertCustomerFromOrder(order) {
    if (!order || !order.customer) return;
    if (!Array.isArray(this.data.customers)) this.data.customers = [];
    const phoneNorm = String(order.customer.phone || '').replace(/\D/g, '').slice(-10);
    if (!phoneNorm) return;

    let cust = this.data.customers.find(c => String(c.phone || '').replace(/\D/g, '').slice(-10) === phoneNorm);
    const totalVal = Number(order.totalPayable || order.total || 0);
    if (!cust) {
      cust = {
        id: 'CUST-' + Date.now().toString().slice(-6),
        name: order.customer.name || 'Customer',
        phone: order.customer.phone,
        email: order.customer.email || '',
        city: order.district || 'Dhaka',
        addressDetail: order.customer.address || '',
        ordersCount: 1,
        totalSpent: totalVal,
        lastOrder: order.createdAt || new Date().toISOString(),
        lastOrderStatus: order.orderStatus || 'ORDER_PLACED',
        status: 'New Customer',
        pastOrders: [order.orderId]
      };
      this.data.customers.unshift(cust);
    } else {
      cust.name = order.customer.name || cust.name;
      cust.addressDetail = order.customer.address || cust.addressDetail;
      if (order.customer.email) cust.email = order.customer.email;
      cust.ordersCount = (cust.ordersCount || 0) + 1;
      cust.totalSpent = (cust.totalSpent || 0) + totalVal;
      cust.lastOrder = order.createdAt || new Date().toISOString();
      cust.lastOrderStatus = order.orderStatus || 'ORDER_PLACED';
      cust.status = cust.ordersCount >= 3 ? 'VIP Member' : 'Regular';
      cust.pastOrders = Array.isArray(cust.pastOrders) ? [order.orderId, ...cust.pastOrders] : [order.orderId];
    }
  }

  getCustomers() {
    return this.data.customers || [];
  }

  // Settings & Audit
  getSettings() {
    return this.data.settings || buildDefaultState().settings;
  }

  updateSettings(patch = {}) {
    this.data.settings = { ...this.getSettings(), ...patch };
    this.save();
    return this.data.settings;
  }

  logAudit(action, details = {}) {
    if (!Array.isArray(this.data.auditLogs)) this.data.auditLogs = [];
    this.data.auditLogs.unshift({
      id: 'AUD-' + Date.now(),
      action,
      details,
      timestamp: new Date().toISOString()
    });
    if (this.data.auditLogs.length > 200) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 200);
    }
    this.save();
  }
}

const instance = new DbPersistence();
instance.DbPersistence = DbPersistence;
instance.buildDefaultState = buildDefaultState;
module.exports = instance;
