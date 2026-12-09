require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();

const { loadBackendEnv } = require('../utils/envLoader');
loadBackendEnv();

const SSLCommerzService = require('../sslcommerz_service');
const SecurityMiddleware = require('../../Security-Management/auth_role_middleware');
const dbPersistence = require('../db_persistence');

const isSandbox = process.env.SSLC_IS_SANDBOX !== 'false';
const sslcommerz = new SSLCommerzService(isSandbox);

/**
 * POST /api/payment/sslcommerz/initiate
 * অনলাইন পেমেন্ট সেশন শুরু
 */
router.post('/sslcommerz/initiate', async (req, res) => {
  try {
    const { orderId, subTotal, shippingCost, totalPayable, customer } = req.body || {};

    if (!orderId || !totalPayable) {
      return res.status(400).json({ success: false, message: 'অর্ডার আইডি ও টাকার পরিমাণ আবশ্যক।' });
    }

    const order = dbPersistence.getOrderById(orderId);
    const authoritativeAmount = order ? order.totalPayable : Number(totalPayable);
    const origin = req.headers.origin || `${req.protocol}://${req.get('host')}`;

    const session = await sslcommerz.initiatePayment({
      orderId,
      subTotal: order ? order.subTotal : subTotal || authoritativeAmount,
      shippingCost: order ? order.shippingCost : shippingCost || 0,
      totalPayable: authoritativeAmount,
      customer: customer || order?.customer || { name: 'Customer', phone: '01700000000' },
      baseUrl: origin
    });

    res.json(session);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/payment/sslcommerz/sandbox-checkout
 * স্যান্ডবক্স মোডে বিকাশ/নগদ/কার্ড পেমেন্ট টেস্ট স্ক্রিন
 */
router.get('/sslcommerz/sandbox-checkout', (req, res) => {
  const { orderId = '', amount = '0', session = '' } = req.query;
  res.send(`<!DOCTYPE html>
<html lang="bn"><head><meta charset="UTF-8"><title>SSLCommerz Sandbox Checkout</title>
<style>body{font-family:Segoe UI,sans-serif;background:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
.card{background:#fff;border:1px solid #cbd5e1;border-radius:14px;padding:30px;max-width:420px;width:90%;box-shadow:0 12px 30px rgba(0,0,0,.08);text-align:center}
.btn{display:block;width:100%;padding:12px;border:none;border-radius:8px;font-weight:700;cursor:pointer;margin-top:10px;font-size:15px}
.ok{background:#10b981;color:#fff}.fail{background:#ef4444;color:#fff}</style></head>
<body><div class="card">
<h2>💳 SSLCommerz Sandbox Gateway</h2>
<p>অর্ডার নম্বর: <strong>${String(orderId).replace(/[<>&"]/g, '')}</strong></p>
<p>পরিশোধযোগ্য: <strong>৳${Number(amount) || 0}</strong></p>
<p style="font-size:12px;color:#64748b">Session: ${String(session).replace(/[<>&"]/g, '')}</p>
<form method="POST" action="/api/payment/sslcommerz/success"><input type="hidden" name="tran_id" value="${String(orderId).replace(/"/g, '')}"><input type="hidden" name="amount" value="${Number(amount) || 0}"><button class="btn ok" type="submit">✅ Simulate Payment Success</button></form>
<form method="POST" action="/api/payment/sslcommerz/fail"><input type="hidden" name="tran_id" value="${String(orderId).replace(/"/g, '')}"><button class="btn fail" type="submit">❌ Simulate Payment Failed</button></form>
</div></body></html>`);
});

/**
 * POST /api/payment/sslcommerz/ipn
 * Webhook ও ক্রিপ্টোগ্রাফিক সিগনেচার যাচাই + অর্ডার স্ট্যাটাস আপডেট
 */
router.post('/sslcommerz/ipn', async (req, res) => {
  const body = req.body || {};
  const receivedSignature = req.headers['x-sslcommerz-signature'] || body.verify_sign;
  const secretKey = process.env.SSLC_IPN_SECRET || process.env.SSLC_STORE_PASSWORD;

  if (!secretKey) {
    return res.status(503).json({
      success: false,
      message: 'পেমেন্ট Webhook সিক্রেট (SSLC_IPN_SECRET / SSLC_STORE_PASSWORD) সার্ভার এনভায়রনমেন্টে কনফিগার করা নেই!'
    });
  }

  const payloadString = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(body);
  const check = SecurityMiddleware.verifyPaymentWebhookSignature(payloadString, receivedSignature, secretKey);

  if (!check.valid) {
    return res.status(400).json({ success: false, message: 'অবৈধ পেমেন্ট সিগনেচার!', reason: check.message });
  }

  const orderId = body.tran_id || body.orderId;
  if (orderId) {
    const order = dbPersistence.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'অর্ডার পাওয়া যায়নি।' });
    }
    const validation = await sslcommerz.validateTransaction(body.val_id || 'IPN-VALID', order.totalPayable);
    if (!validation.isValid) {
      return res.status(400).json({ success: false, message: validation.message });
    }
    dbPersistence.updateOrder(orderId, {
      paymentStatus: 'PAID',
      paymentValId: body.val_id || validation.valId,
      bankTranId: validation.bankTranId
    });
  }

  res.json({
    success: true,
    message: 'পেমেন্ট Webhook সফলভাবে ভেরিফাই ও অর্ডার স্ট্যাটাস PAID আপডেট করা হয়েছে।'
  });
});

router.post('/sslcommerz/success', (req, res) => {
  const body = req.body || {};
  const orderId = body.tran_id || req.query.orderId;
  if (orderId && (isSandbox || body.val_id)) {
    const order = dbPersistence.getOrderById(orderId);
    if (order) {
      dbPersistence.updateOrder(orderId, {
        paymentStatus: 'PAID',
        paymentValId: body.val_id || `SANDBOX-${Date.now()}`
      });
    }
  }
  res.send('<h2>✅ পেমেন্ট সফল হয়েছে! ধন্যবাদ।</h2><script>setTimeout(() => window.location.href="/", 2500);</script>');
});

router.post('/sslcommerz/fail', (req, res) => {
  const body = req.body || {};
  const orderId = body.tran_id || req.query.orderId;
  if (orderId) {
    dbPersistence.updateOrder(orderId, { paymentStatus: 'FAILED' });
  }
  res.send('<h2>❌ পেমেন্ট ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।</h2><script>setTimeout(() => window.location.href="/", 2500);</script>');
});

router.post('/sslcommerz/cancel', (req, res) => {
  const body = req.body || {};
  const orderId = body.tran_id || req.query.orderId;
  if (orderId) {
    dbPersistence.updateOrder(orderId, { paymentStatus: 'CANCELLED' });
  }
  res.send('<h2>⚠️ পেমেন্ট বাতিল করা হয়েছে।</h2><script>setTimeout(() => window.location.href="/", 2500);</script>');
});

module.exports = router;
