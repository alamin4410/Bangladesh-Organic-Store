require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();
const dbPersistence = require('../db_persistence');
const { authenticateToken, requireAdmin } = require('../middlewares/authMiddleware');

/**
 * GET /api/products
 * ক্যাটালগ ফিল্টারিং, সার্চিং ও সর্টিং (Shared Persistent DB)
 */
router.get('/', (req, res) => {
  const { category, search, minPrice, maxPrice, inStockOnly } = req.query;
  let results = [...dbPersistence.getProducts()];

  if (category && category !== 'সকল পণ্য' && category !== 'all') {
    results = results.filter((p) => p.category === category || p.cat === category);
  }

  if (search) {
    const q = String(search).toLowerCase();
    results = results.filter(
      (p) =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
    );
  }

  if (minPrice) {
    results = results.filter((p) => Number(p.price) >= Number(minPrice));
  }
  if (maxPrice) {
    results = results.filter((p) => Number(p.price) <= Number(maxPrice));
  }
  if (inStockOnly === 'true') {
    results = results.filter((p) => Number(p.stock) > 0);
  }

  res.json({
    success: true,
    count: results.length,
    products: results
  });
});

/**
 * GET /api/products/:id
 * একক পণ্যের বিস্তারিত বিবরণ (Supports slug ID, PROD-* SKU, and aliases)
 */
router.get('/:id', (req, res) => {
  const product = dbPersistence.findProduct(req.params.id);
  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'পণ্যটি খুঁজে পাওয়া যায়নি।'
    });
  }

  res.json({
    success: true,
    product
  });
});

/**
 * POST /api/products (Admin Only)
 */
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const body = req.body || {};
  if (!body.title && !body.name) {
    return res.status(400).json({ success: false, message: 'পণ্যের নাম আবশ্যক।' });
  }
  const price = Number(body.price);
  if (isNaN(price) || price <= 0) {
    return res.status(400).json({ success: false, message: 'সঠিক বিক্রয়মূল্য প্রদান করুন।' });
  }

  const created = dbPersistence.addProduct(body);
  res.status(201).json({
    success: true,
    message: 'নতুন পণ্য সফলভাবে যুক্ত ও সংরক্ষিত হয়েছে।',
    product: created
  });
});

/**
 * PUT /api/products/:id (Admin Only)
 */
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const updated = dbPersistence.updateProduct(req.params.id, req.body || {});
  if (!updated) {
    return res.status(404).json({ success: false, message: 'পণ্যটি পাওয়া যায়নি।' });
  }
  res.json({
    success: true,
    message: 'পণ্যের তথ্য সফলভাবে আপডেট হয়েছে।',
    product: updated
  });
});

/**
 * PATCH /api/products/:id/stock (Admin Only)
 */
router.patch('/:id/stock', authenticateToken, requireAdmin, (req, res) => {
  const { delta, stock } = req.body || {};
  const product = dbPersistence.findProduct(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'পণ্যটি পাওয়া যায়নি।' });
  }

  let newStock;
  if (stock !== undefined) {
    const parsed = Math.max(0, parseInt(stock, 10) || 0);
    dbPersistence.updateProduct(product.id, { stock: parsed });
    newStock = parsed;
  } else {
    newStock = dbPersistence.updateStock(product.id, parseInt(delta || 0, 10) || 0);
  }

  res.json({
    success: true,
    id: product.id,
    sku: product.sku,
    stock: newStock
  });
});

Object.defineProperty(router, 'productsData', {
  get: () => dbPersistence.getProducts()
});

module.exports = router;
