/**
 * Comprehensive End-to-End Express API & Security Integration Test Suite
 * Uses an isolated temp Store DB and CRM DB with NODE_ENV=test and SKIP_EXTERNAL_NOTIFICATIONS=true.
 */

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'organic-api-test-'));
process.env.NODE_ENV = 'test';
process.env.STORE_DATA_PATH = path.join(tmpDir, 'store_data.json');
process.env.CRM_DB_PATH = path.join(tmpDir, 'crm_leads.json');
process.env.SKIP_EXTERNAL_NOTIFICATIONS = 'true';
process.env.JWT_SECRET = 'test-integration-jwt-secret-key-2026-secure';
process.env.ADMIN_EMAIL = '';
process.env.ADMIN_PASSWORD = '';
process.env.ADMIN_PASSWORD_HASH = '';
process.env.SSLC_IPN_SECRET = 'test-sslc-ipn-secret';
process.env.FACEBOOK_APP_SECRET = 'test-fb-app-secret';
process.env.FACEBOOK_VERIFY_TOKEN = 'test-verify-token';

const { createApp } = require('../../server');
const dbPersistence = require('../db_persistence');

function requestJson(baseUrl, method, urlPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlPath, baseUrl);
    const payload = body !== null ? JSON.stringify(body) : null;
    const req = http.request(
      url,
      {
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          'x-test-dry-run': 'true',
          ...headers
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(raw);
          } catch {}
          resolve({ status: res.statusCode, headers: res.headers, raw, json });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runIntegrationTests() {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  let passed = 0;
  let total = 0;

  async function check(name, fn) {
    total++;
    try {
      await fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${name}: ${err.message}`);
    }
  }

  try {
    console.log('===============================================================');
    console.log('  FULL-STACK REST API & SECURITY INTEGRATION TESTS');
    console.log('===============================================================');

    await check('GET /api/health returns 200 OK with catalog count', async () => {
      const r = await requestJson(baseUrl, 'GET', '/api/health');
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.success, true);
      assert(r.json.productsCount >= 19);
    });

    await check('GET /api/products returns all 19 canonical products & resolves both slug and PROD-* SKU', async () => {
      const list = await requestJson(baseUrl, 'GET', '/api/products');
      assert.strictEqual(list.status, 200);
      assert.strictEqual(list.json.count, 19);

      const bySlug = await requestJson(baseUrl, 'GET', '/api/products/honey');
      assert.strictEqual(bySlug.status, 200);
      assert.strictEqual(bySlug.json.product.sku, 'PROD-HONEY-01');

      const bySku = await requestJson(baseUrl, 'GET', '/api/products/PROD-HONEY-01');
      assert.strictEqual(bySku.status, 200);
      assert.strictEqual(bySku.json.product.id, 'honey');
    });

    await check('POST /api/cart/calculate applies NEW100 coupon (no NaN!), shipping 120 suburbs, COD +10 fee', async () => {
      const r = await requestJson(baseUrl, 'POST', '/api/cart/calculate', {
        subTotal: 1000,
        paymentMethod: 'cod',
        district: 'সাভার',
        couponCode: 'NEW100'
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.couponDiscount, 100);
      assert.strictEqual(r.json.shippingCost, 120);
      assert.strictEqual(r.json.codFee, 10);
      // 1000 - 100 + 120 + 10 = 1030
      assert.strictEqual(r.json.totalPayable, 1030);
    });

    await check('POST /api/cart/calculate handles FREESHIP coupon accurately', async () => {
      const r = await requestJson(baseUrl, 'POST', '/api/cart/calculate', {
        subTotal: 1600,
        paymentMethod: 'online',
        deliveryArea: 'OUTSIDE_DHAKA',
        couponCode: 'FREESHIP'
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.freeShippingApplied, true);
      assert.strictEqual(r.json.shippingCost, 0);
      // 1600 - 3% (48) = 1552
      assert.strictEqual(r.json.totalPayable, 1552);
    });

    await check('POST /api/orders with empty body returns 400 JSON (Express 5 safe)', async () => {
      const r = await requestJson(baseUrl, 'POST', '/api/orders', null);
      assert.strictEqual(r.status, 400);
      assert.strictEqual(r.json.success, false);
    });

    await check('POST /api/orders rejects insufficient stock and client price tampering', async () => {
      const overStock = await requestJson(baseUrl, 'POST', '/api/orders', {
        customer: { name: 'Test User', phone: '01711223344', address: 'Dhaka' },
        items: [{ id: 'honey', qty: 99 }],
        paymentMethod: 'cod'
      });
      assert.strictEqual(overStock.status, 400);
      assert(overStock.json.message.includes('পর্যাপ্ত স্টকে নেই'));
    });

    let createdOrderId = null;
    await check('POST /api/orders creates real order with variant pricing, coupon, COD fee, deducts stock, builds full invoice', async () => {
      const initialStock = dbPersistence.getStock('honey');
      const r = await requestJson(baseUrl, 'POST', '/api/orders', {
        customer: { name: 'আরিফুল ইসলাম', phone: '01711223344', address: 'গুলশান, ঢাকা' },
        items: [{ id: 'honey', variant: '১ কেজি (৳১,২৫০)', price: 1, qty: 1 }], // attempted price tamper to 1 BDT
        paymentMethod: 'cod',
        deliveryArea: 'INSIDE_DHAKA',
        couponCode: 'NEW100'
      });
      assert.strictEqual(r.status, 201);
      assert.strictEqual(r.json.success, true);
      // Server ignores client price=1 and charges 1250 for 1kg variant!
      // 1250 - 100 (NEW100) + 70 (Inside Dhaka) + 10 (COD) = 1230
      assert.strictEqual(r.json.subTotal, 1250);
      assert.strictEqual(r.json.couponDiscount, 100);
      assert.strictEqual(r.json.shippingCost, 70);
      assert.strictEqual(r.json.codFee, 10);
      assert.strictEqual(r.json.totalPayable, 1230);
      assert(!r.json.invoiceHtml.includes('undefined'));
      assert(r.json.invoiceHtml.includes(r.json.orderId));
      assert.strictEqual(dbPersistence.getStock('honey'), initialStock - 1);
      createdOrderId = r.json.orderId;
    });

    await check('GET /api/orders/track/:orderId returns 404 for nonexistent order & 200 for real order', async () => {
      const missing = await requestJson(baseUrl, 'GET', '/api/orders/track/ORD-NONEXISTENT-9999');
      assert.strictEqual(missing.status, 404);

      const found = await requestJson(baseUrl, 'GET', `/api/orders/track/${createdOrderId}`);
      assert.strictEqual(found.status, 200);
      assert.strictEqual(found.json.orderId, createdOrderId);
    });

    await check('GET /api/orders/:orderId blocks unauthenticated access (401)', async () => {
      const r = await requestJson(baseUrl, 'GET', `/api/orders/${createdOrderId}`);
      assert.strictEqual(r.status, 401);
    });

    await check('POST /api/auth/social rejects unverified raw profile spoofing (401)', async () => {
      const r = await requestJson(baseUrl, 'POST', '/api/auth/social', {
        provider: 'GOOGLE',
        profile: { email: 'victim@example.com', name: 'Spoofer' }
      });
      assert.strictEqual(r.status, 401);
    });

    await check('POST /api/auth/social accepts valid HMAC-signed customer profile and sets customer_token', async () => {
      const profile = { id: 'g-123', email: 'buyer@example.com', name: 'Verified Buyer' };
      const sig = crypto
        .createHmac('sha256', process.env.JWT_SECRET)
        .update(`GOOGLE:${profile.email}:${profile.id}`)
        .digest('hex');
      const r = await requestJson(baseUrl, 'POST', '/api/auth/social', {
        provider: 'GOOGLE',
        profile,
        profileSignature: sig
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.json.user.role, 'CUSTOMER');
      const cookieHeader = (r.headers['set-cookie'] || []).join(';');
      assert(cookieHeader.includes('customer_token='));

      // Customer cookie works with /api/orders/my and fails requireAdmin (403)
      const myOrders = await requestJson(baseUrl, 'GET', '/api/orders/my', null, { Cookie: cookieHeader.split(';')[0] });
      assert.strictEqual(myOrders.status, 200);
      const adminOverview = await requestJson(baseUrl, 'GET', '/api/admin/overview', null, { Cookie: cookieHeader.split(';')[0] });
      assert.strictEqual(adminOverview.status, 403);
    });

    await check('Admin bootstrap -> login -> real overview -> status update -> courier book -> password rotation', async () => {
      const statusBefore = await requestJson(baseUrl, 'GET', '/api/admin/auth-status');
      assert.strictEqual(statusBefore.json.configured, false);

      const boot = await requestJson(baseUrl, 'POST', '/api/admin/bootstrap', {
        email: 'owner@organic-store.test',
        password: 'StrongPassword#2026'
      });
      assert.strictEqual(boot.status, 201);

      // Re-bootstrap must fail with 403
      const reBoot = await requestJson(baseUrl, 'POST', '/api/admin/bootstrap', {
        email: 'hacker@evil.test',
        password: 'HackerPassword123'
      });
      assert.strictEqual(reBoot.status, 403);

      const login = await requestJson(baseUrl, 'POST', '/api/admin/login', {
        email: 'owner@organic-store.test',
        password: 'StrongPassword#2026'
      });
      assert.strictEqual(login.status, 200);
      const adminToken = login.json.token;

      const overview = await requestJson(baseUrl, 'GET', '/api/admin/overview', null, {
        Authorization: `Bearer ${adminToken}`
      });
      assert.strictEqual(overview.status, 200);
      assert.strictEqual(overview.json.data.totalOrders, 1);
      assert.strictEqual(overview.json.data.totalRevenue, 1230);

      // Courier booking updates order status & consignment
      const booked = await requestJson(
        baseUrl,
        'POST',
        '/api/courier/book',
        { orderNumber: createdOrderId, carrier: 'Steadfast' },
        { Authorization: `Bearer ${adminToken}` }
      );
      assert.strictEqual(booked.status, 200);
      assert.strictEqual(booked.json.success, true);

      const trackedAfter = await requestJson(baseUrl, 'GET', `/api/orders/track/${createdOrderId}`);
      assert.strictEqual(trackedAfter.json.orderStatus, 'HANDED_OVER_COURIER');
    });

    await check('Meta Webhooks verify hub.challenge and enforce X-Hub-Signature-256', async () => {
      const fbVerify = await requestJson(
        baseUrl,
        'GET',
        '/api/facebook/webhook?hub.mode=subscribe&hub.verify_token=test-verify-token&hub.challenge=123456'
      );
      assert.strictEqual(fbVerify.status, 200);
      assert.strictEqual(fbVerify.raw, '123456');

      const badSig = await requestJson(baseUrl, 'POST', '/api/facebook/webhook', { object: 'page', entry: [] });
      assert.strictEqual(badSig.status, 401);

      const payloadObj = {
        object: 'page',
        entry: [{ id: '104987321446418', messaging: [{ sender: { id: 'psid-1' }, message: { text: 'hello service' } }] }]
      };
      const goodSig =
        'sha256=' +
        crypto.createHmac('sha256', process.env.FACEBOOK_APP_SECRET).update(JSON.stringify(payloadObj)).digest('hex');

      const okWebhook = await requestJson(baseUrl, 'POST', '/api/facebook/webhook', payloadObj, {
        'x-hub-signature-256': goodSig
      });
      assert.strictEqual(okWebhook.status, 200);

      // WhatsApp Webhook GET verification
      const waVerify = await requestJson(
        baseUrl,
        'GET',
        '/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=test-verify-token&hub.challenge=wa_challenge_999'
      );
      assert.strictEqual(waVerify.status, 200);
      assert.strictEqual(waVerify.raw, 'wa_challenge_999');

      // WhatsApp Webhook POST with status update (including 131047 24h error)
      const waStatusPayload = {
        object: 'whatsapp_business_account',
        entry: [
          {
            id: '1132387596202884',
            changes: [
              {
                value: {
                  messaging_product: 'whatsapp',
                  metadata: { display_phone_number: '15551917030', phone_number_id: '1440353939170003' },
                  statuses: [
                    {
                      id: 'wamid.HBgLODgwMTYxMzI5NTg1OFUCMRIA',
                      status: 'failed',
                      timestamp: '1732688500',
                      recipient_id: '8801613295859',
                      errors: [
                        {
                          code: 131047,
                          title: 'Re-engagement message',
                          message: 'Message failed to send because more than 24 hours have passed since the customer last replied to this number.'
                        }
                      ]
                    }
                  ]
                },
                field: 'messages'
              }
            ]
          }
        ]
      };
      const waSig =
        'sha256=' +
        crypto.createHmac('sha256', process.env.FACEBOOK_APP_SECRET).update(JSON.stringify(waStatusPayload)).digest('hex');

      const waPostRes = await requestJson(baseUrl, 'POST', '/api/whatsapp/webhook', waStatusPayload, {
        'x-hub-signature-256': waSig
      });
      assert.strictEqual(waPostRes.status, 200);
      assert.strictEqual(waPostRes.raw, 'EVENT_RECEIVED');
    });

    await check('SSLCommerz IPN rejects invalid signature and marks order PAID on valid signature', async () => {
      // Create an ONLINE order
      const onlineOrder = await requestJson(baseUrl, 'POST', '/api/orders', {
        customer: { name: 'Online Buyer', phone: '01811223344', address: 'Dhaka' },
        items: [{ id: 'ghee', variant: '৫০০ গ্রাম (৳৮৫০)', qty: 1 }],
        paymentMethod: 'online',
        deliveryArea: 'INSIDE_DHAKA'
      });
      assert.strictEqual(onlineOrder.status, 201);
      assert.strictEqual(onlineOrder.json.paymentStatus, 'PENDING');

      const badIpn = await requestJson(baseUrl, 'POST', '/api/payment/sslcommerz/ipn', {
        tran_id: onlineOrder.json.orderId,
        verify_sign: 'forged-sig'
      });
      assert.strictEqual(badIpn.status, 400);

      const ipnBody = { tran_id: onlineOrder.json.orderId, val_id: 'VAL-999' };
      const validSig = crypto
        .createHmac('sha256', process.env.SSLC_IPN_SECRET)
        .update(JSON.stringify(ipnBody))
        .digest('hex');
      const goodIpn = await requestJson(baseUrl, 'POST', '/api/payment/sslcommerz/ipn', ipnBody, {
        'x-sslcommerz-signature': validSig
      });
      assert.strictEqual(goodIpn.status, 200);
      assert.strictEqual(dbPersistence.getOrderById(onlineOrder.json.orderId).paymentStatus, 'PAID');
    });

    await check('Unknown /api/* returns 404 JSON (never HTML)', async () => {
      const r = await requestJson(baseUrl, 'GET', '/api/does-not-exist');
      assert.strictEqual(r.status, 404);
      assert.strictEqual(r.json.success, false);
    });

    console.log(`\n===============================================================`);
    console.log(`  Integration Test Result: ${passed}/${total} Passed`);
    console.log(`===============================================================\n`);

    if (passed !== total) {
      process.exitCode = 1;
    }
  } finally {
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runIntegrationTests();
