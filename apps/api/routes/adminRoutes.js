require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const { loadBackendEnv, updateBackendEnv, ensureJwtSecret } = require('../utils/envLoader');
loadBackendEnv();

const { authenticateToken, requireAdmin } = require('../middlewares/authMiddleware');
const InventoryAlertService = require('../inventory_alert_service');
const dbPersistence = require('../db_persistence');

function timingSafeEqualStr(a, b) {
  const ha = crypto.createHash('sha256').update(String(a || '')).digest();
  const hb = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function getConfiguredAdmin() {
  loadBackendEnv({ override: false });
  return {
    email: process.env.ADMIN_EMAIL || '',
    passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
    plainPassword: process.env.ADMIN_PASSWORD || ''
  };
}

function isAdminConfigured() {
  const cfg = getConfiguredAdmin();
  return Boolean(cfg.email && (cfg.passwordHash || cfg.plainPassword));
}

function verifyAdminPassword(candidate) {
  const cfg = getConfiguredAdmin();
  if (!candidate) return false;
  if (cfg.passwordHash) {
    return bcrypt.compareSync(String(candidate), cfg.passwordHash);
  }
  if (cfg.plainPassword) {
    return timingSafeEqualStr(String(candidate), cfg.plainPassword);
  }
  return false;
}

function maskEmail(email) {
  if (!email || !email.includes('@')) return '';
  const [local, domain] = email.split('@');
  const shown = local.slice(0, 2);
  return `${shown}***@${domain}`;
}

function buildLiveInventoryAlerts() {
  const settings = dbPersistence.getSettings();
  const defaultThreshold = Number(settings.lowStockThreshold) || 5;
  const inventoryAlertService = new InventoryAlertService(defaultThreshold);
  const products = dbPersistence.getProducts();
  for (const p of products) {
    inventoryAlertService.registerItem(p.id, {
      title: p.title || p.name,
      initialStock: Number(p.stock) || 0,
      threshold: Number(p.threshold) || defaultThreshold
    });
  }
  return inventoryAlertService.getAdminInventoryOverview();
}

function normalizeUiOrder(order) {
  const statusMap = {
    ORDER_PLACED: 'Pending',
    PACKED: 'Pending',
    HANDED_OVER_COURIER: 'Shipped',
    OUT_FOR_DELIVERY: 'Shipped',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled'
  };
  const uiStatus = statusMap[order.orderStatus] || order.status || 'Pending';
  const itemsDesc = Array.isArray(order.items)
    ? order.items.map((it) => `${it.title} (×${it.qty})`).join(', ')
    : order.items || '';

  return {
    id: order.orderId,
    orderId: order.orderId,
    date: order.createdAt || order.createdAtIso || '',
    customer: order.customer?.name || 'Customer',
    phone: order.customer?.phone || '',
    address: order.customer?.address || '',
    items: itemsDesc,
    itemsList: (order.items || []).map((it) => ({
      id: it.id,
      sku: it.sku,
      name: it.title,
      variant: it.variant,
      qty: it.qty,
      rate: it.price,
      total: it.total
    })),
    subtotal: Number(order.subTotal || 0),
    shipping: Number(order.shippingCost || 0),
    discount: Number(order.onlineDiscount || 0) + Number(order.couponDiscount || 0),
    codFee: Number(order.codFee || 0),
    total: Number(order.totalPayable || 0),
    payment:
      order.paymentStatus === 'PAID'
        ? `${order.paymentMethod || 'Online'} (Paid)`
        : order.paymentMethod === 'COD'
          ? 'Cash on Delivery'
          : `${order.paymentMethod} (${order.paymentStatus})`,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: uiStatus,
    orderStatus: order.orderStatus,
    carrier: (order.courierName || 'Steadfast').replace(' Courier', ''),
    tracking: order.consignmentId || 'Pending Pickup',
    weight: order.totalWeightKg || 1
  };
}

/**
 * GET /api/admin/auth-status
 * Public check whether first-time admin setup is complete
 */
router.get('/auth-status', (req, res) => {
  const cfg = getConfiguredAdmin();
  const configured = isAdminConfigured();
  res.json({
    success: true,
    configured,
    emailHint: configured ? maskEmail(cfg.email) : null
  });
});

/**
 * POST /api/admin/bootstrap
 * One-time localhost-only setup when no admin credentials are configured in Backend/.env
 */
router.post('/bootstrap', (req, res) => {
  if (isAdminConfigured()) {
    return res.status(403).json({
      success: false,
      message: 'অ্যাডমিন ক্রেডেনশিয়াল ইতিমধ্যেই কনফিগার করা আছে। লগইন করে পরিবর্তন করুন।'
    });
  }

  const remoteIp = req.ip || req.socket?.remoteAddress || '';
  const isLocal =
    remoteIp === '127.0.0.1' ||
    remoteIp === '::1' ||
    remoteIp === '::ffff:127.0.0.1' ||
    (process.env.ADMIN_BOOTSTRAP_SECRET && req.body?.bootstrapSecret === process.env.ADMIN_BOOTSTRAP_SECRET);

  if (!isLocal) {
    return res.status(403).json({
      success: false,
      message: 'প্রথমবার অ্যাডমিন সেটআপ শুধুমাত্র লোকাল সার্ভার থেকেই অনুমোদিত।'
    });
  }

  const { email, password } = req.body || {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(String(email).trim())) {
    return res.status(400).json({ success: false, message: 'বৈধ অ্যাডমিন ইমেইল প্রদান করুন।' });
  }
  if (!password || String(password).trim().length < 8) {
    return res.status(400).json({ success: false, message: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।' });
  }

  const cleanEmail = String(email).trim();
  const hash = bcrypt.hashSync(String(password).trim(), 10);
  const jwtSecret = ensureJwtSecret();

  if (process.env.NODE_ENV !== 'test') {
    updateBackendEnv({
      ADMIN_EMAIL: cleanEmail,
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_PASSWORD: null,
      JWT_SECRET: jwtSecret
    });
  } else {
    process.env.ADMIN_EMAIL = cleanEmail;
    process.env.ADMIN_PASSWORD_HASH = hash;
  }

  res.status(201).json({
    success: true,
    message: 'প্রথমবারের অ্যাডমিন অ্যাকাউন্ট সফলভাবে সেটআপ হয়েছে! এখন লগইন করুন।',
    email: cleanEmail
  });
});

/**
 * POST /api/admin/login
 * সুপার অ্যাডমিন সিকিউর লগইন ও JWT ইস্যু
 */
router.post('/login', (req, res) => {
  if (!isAdminConfigured()) {
    return res.status(503).json({
      success: false,
      needsSetup: true,
      message: 'অ্যাডমিন অ্যাকাউন্ট এখনো সেটআপ করা হয়নি। প্রথমবার ইমেইল ও পাসওয়ার্ড সেট করুন।'
    });
  }

  const { email, password } = req.body || {};
  const cfg = getConfiguredAdmin();

  if (!email || !password || String(email).trim().toLowerCase() !== cfg.email.toLowerCase() || !verifyAdminPassword(password)) {
    return res.status(401).json({
      success: false,
      message: 'ভুল ইমেইল অথবা পাসওয়ার্ড! প্রবেশাধিকার সংরক্ষিত।'
    });
  }

  const payload = {
    email: cfg.email,
    role: 'ADMIN',
    name: 'স্টোর ওনার (Super Admin)'
  };

  const token = jwt.sign(payload, ensureJwtSecret(), { expiresIn: '7d' });

  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  res.json({
    success: true,
    message: 'সুপার অ্যাডমিন লগইন সফল হয়েছে!',
    token,
    user: payload
  });
});

/**
 * POST /api/admin/logout
 */
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'লগআউট সম্পন্ন হয়েছে।' });
});

/**
 * GET /api/admin/me
 */
router.get('/me', authenticateToken, requireAdmin, (req, res) => {
  res.json({ success: true, user: req.user });
});

/**
 * GET /api/admin/overview
 * রিয়েল ডাটাবেজ ভিত্তিক অ্যাডমিন ওভারভিউ স্ট্যাটাস
 */
router.get('/overview', authenticateToken, requireAdmin, (req, res) => {
  const { report, activeAlerts } = buildLiveInventoryAlerts();
  const orders = dbPersistence.getAllOrders();
  const products = dbPersistence.getProducts();
  const customers = dbPersistence.getCustomers();
  const settings = dbPersistence.getSettings();

  const todayIsoPrefix = new Date().toISOString().slice(0, 10);
  let todaySales = 0;
  let totalRevenue = 0;
  let pendingOrders = 0;
  let shippedOrders = 0;
  let deliveredOrders = 0;

  for (const o of orders) {
    const val = Number(o.totalPayable || o.total || 0);
    if (o.orderStatus !== 'CANCELLED') {
      totalRevenue += val;
      if (!o.createdAtIso || String(o.createdAtIso).startsWith(todayIsoPrefix)) {
        todaySales += val;
      }
    }
    if (o.orderStatus === 'ORDER_PLACED' || o.orderStatus === 'PACKED') pendingOrders++;
    else if (o.orderStatus === 'HANDED_OVER_COURIER' || o.orderStatus === 'OUT_FOR_DELIVERY') shippedOrders++;
    else if (o.orderStatus === 'DELIVERED') deliveredOrders++;
  }

  res.json({
    success: true,
    data: {
      todaySales,
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      shippedOrders,
      deliveredOrders,
      lowStockAlertsCount: activeAlerts.length,
      alerts: activeAlerts,
      inventoryReport: report,
      orders: orders.map(normalizeUiOrder),
      products,
      customers,
      settings
    }
  });
});

/**
 * GET /api/admin/orders
 */
router.get('/orders', authenticateToken, requireAdmin, (req, res) => {
  const orders = dbPersistence.getAllOrders().map(normalizeUiOrder);
  res.json({ success: true, count: orders.length, orders });
});

/**
 * PATCH /api/admin/orders/:orderId/status
 */
router.patch('/orders/:orderId/status', authenticateToken, requireAdmin, (req, res) => {
  const { status } = req.body || {};
  const reverseMap = {
    Pending: 'ORDER_PLACED',
    Shipped: 'HANDED_OVER_COURIER',
    Delivered: 'DELIVERED',
    Cancelled: 'CANCELLED',
    ORDER_PLACED: 'ORDER_PLACED',
    PACKED: 'PACKED',
    HANDED_OVER_COURIER: 'HANDED_OVER_COURIER',
    OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
    DELIVERED: 'DELIVERED',
    CANCELLED: 'CANCELLED'
  };

  const mappedStatus = reverseMap[status];
  if (!mappedStatus) {
    return res.status(400).json({ success: false, message: 'অবৈধ অর্ডার স্ট্যাটাস।' });
  }

  const patch = { orderStatus: mappedStatus };
  if (mappedStatus === 'DELIVERED') {
    const existing = dbPersistence.getOrderById(req.params.orderId);
    if (existing && existing.paymentMethod === 'COD') {
      patch.paymentStatus = 'PAID';
    }
  }

  const updated = dbPersistence.updateOrder(req.params.orderId, patch);
  if (!updated) {
    return res.status(404).json({ success: false, message: 'অর্ডারটি খুঁজে পাওয়া যায়নি।' });
  }

  dbPersistence.logAudit('ORDER_STATUS_UPDATED', { orderId: updated.orderId, orderStatus: mappedStatus });
  res.json({ success: true, order: normalizeUiOrder(updated) });
});

/**
 * PUT /api/admin/orders/:orderId
 * Invoice & customer info update
 */
router.put('/orders/:orderId', authenticateToken, requireAdmin, (req, res) => {
  const existing = dbPersistence.getOrderById(req.params.orderId);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'অর্ডারটি খুঁজে পাওয়া যায়নি।' });
  }

  const body = req.body || {};
  const patch = {};
  if (body.customerName || body.phone || body.address) {
    patch.customer = {
      ...existing.customer,
      ...(body.customerName ? { name: body.customerName } : {}),
      ...(body.phone ? { phone: body.phone } : {}),
      ...(body.address ? { address: body.address } : {})
    };
  }
  if (body.shipping !== undefined) patch.shippingCost = Number(body.shipping) || 0;
  if (body.subtotal !== undefined) patch.subTotal = Number(body.subtotal) || 0;
  if (body.discount !== undefined) patch.onlineDiscount = Number(body.discount) || 0;
  if (body.total !== undefined) patch.totalPayable = Number(body.total) || 0;

  const updated = dbPersistence.updateOrder(req.params.orderId, patch);
  res.json({ success: true, order: normalizeUiOrder(updated) });
});

/**
 * GET /api/admin/customers
 */
router.get('/customers', authenticateToken, requireAdmin, (req, res) => {
  const customers = dbPersistence.getCustomers();
  res.json({ success: true, count: customers.length, customers });
});

/**
 * GET & PUT /api/admin/settings
 */
router.get('/settings', authenticateToken, requireAdmin, (req, res) => {
  res.json({ success: true, settings: dbPersistence.getSettings() });
});

router.put('/settings', authenticateToken, requireAdmin, (req, res) => {
  const updated = dbPersistence.updateSettings(req.body || {});
  res.json({ success: true, message: 'স্টোর সেটিংস সফলভাবে সংরক্ষিত হয়েছে!', settings: updated });
});

/**
 * GET /api/admin/inventory-alerts
 */
router.get('/inventory-alerts', authenticateToken, requireAdmin, (req, res) => {
  const { activeAlerts } = buildLiveInventoryAlerts();
  res.json({
    success: true,
    alerts: activeAlerts
  });
});

/**
 * POST /api/admin/update-credentials
 * Setup or change Admin Email & Password (Protected by RBAC + Strict Current Password Verification)
 */
router.post('/update-credentials', authenticateToken, requireAdmin, (req, res) => {
  const { currentPassword, newEmail, newPassword } = req.body || {};

  if (!currentPassword) {
    return res.status(400).json({
      success: false,
      message: 'বর্তমান পাসওয়ার্ড প্রদান করা আবশ্যক!'
    });
  }

  if (!newEmail || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'নতুন ইমেইল এবং নতুন পাসওয়ার্ড উভয়ই আবশ্যক!'
    });
  }

  if (!verifyAdminPassword(currentPassword)) {
    return res.status(401).json({
      success: false,
      message: 'বর্তমান পাসওয়ার্ড মেলেনি! প্রমাণীকরণ ব্যর্থ।'
    });
  }

  if (String(newPassword).trim().length < 8) {
    return res.status(400).json({
      success: false,
      message: 'নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে!'
    });
  }

  const cleanEmail = String(newEmail).trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({
      success: false,
      message: 'একটি সঠিক ও বৈধ ইমেইল অ্যাড্রেস প্রদান করুন!'
    });
  }

  const hash = bcrypt.hashSync(String(newPassword).trim(), 10);

  try {
    if (process.env.NODE_ENV !== 'test') {
      updateBackendEnv({
        ADMIN_EMAIL: cleanEmail,
        ADMIN_PASSWORD_HASH: hash,
        ADMIN_PASSWORD: null
      });
    } else {
      process.env.ADMIN_EMAIL = cleanEmail;
      process.env.ADMIN_PASSWORD_HASH = hash;
    }
  } catch (err) {
    console.error('Failed to update Backend/.env:', err.message);
    return res.status(500).json({ success: false, message: 'ক্রেডেনশিয়াল সংরক্ষণে সমস্যা হয়েছে।' });
  }

  res.json({
    success: true,
    message: 'Admin credentials updated successfully! You can now log in with your new email and password.',
    newEmail: cleanEmail
  });
});

module.exports = router;
