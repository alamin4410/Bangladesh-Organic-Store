require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();

const { loadBackendEnv } = require('../utils/envLoader');
loadBackendEnv();

const InvoiceService = require('../invoice_service');
const OrderTrackingService = require('../order_tracking_service');
const CheckoutPricingService = require('../checkout_pricing_service');
const DynamicShippingEngine = require('../dynamic_shipping_engine');
const CouponService = require('../coupon_service');
const SSLCommerzService = require('../sslcommerz_service');
const InventoryAlertService = require('../inventory_alert_service');
const dbPersistence = require('../db_persistence');
const { resolveVariantSelection } = require('../catalog_data');
const cartRoutes = require('./cartRoutes');
const { authenticateToken } = require('../middlewares/authMiddleware');
const whatsappService = require('../services/whatsapp_service');
const telegramBot = require('../telegram_bot_service');
const emailService = require('../services/email_automation_service');

const invoiceService = new InvoiceService();
const trackingService = new OrderTrackingService();
const shippingEngine = new DynamicShippingEngine();
const couponService = new CouponService();
const sslcommerz = new SSLCommerzService(process.env.SSLC_IS_SANDBOX !== 'false');

function getDestinationType(district, deliveryArea) {
  return cartRoutes.getDestinationType(district, deliveryArea);
}

async function dispatchPostOrderAutomations(orderRecord, invoiceHtml, lowStockWarnings, dryRun = false) {
  loadBackendEnv({ override: false });
  const results = {
    whatsappOwner: 'skipped',
    whatsappCustomer: 'skipped',
    telegram: 'skipped',
    email: 'skipped'
  };

  const salesNotificationsEnabled = process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS === 'true';

  if (!salesNotificationsEnabled) {
    results.whatsappOwner = 'disabled';
    results.whatsappCustomer = 'disabled';
  }

  if (dryRun || process.env.SKIP_EXTERNAL_NOTIFICATIONS === 'true') {
    return { dryRun: true, ...results };
  }

  const ownerPhone = process.env.OWNER_WHATSAPP || '8801613295859';
  const itemsSummary = orderRecord.items
    .map((it) => `${it.title}${it.variant ? ` (${it.variant})` : ''} × ${it.qty}`)
    .join('\n• ');

  const ownerMsg =
    `🛍️ *নতুন অর্ডার এসেছে! #${orderRecord.orderId}*\n\n` +
    `👤 ক্রেতা: ${orderRecord.customer.name}\n` +
    `📞 ফোন: ${orderRecord.customer.phone}\n` +
    `📍 ঠিকানা: ${orderRecord.customer.address}\n` +
    `💳 পেমেন্ট: ${orderRecord.paymentMethod}\n` +
    `💰 মোট বিল: ৳${orderRecord.totalPayable}\n\n` +
    `📦 পণ্য:\n• ${itemsSummary}` +
    (lowStockWarnings.length > 0 ? `\n\n⚠️ *লো-স্টক সতর্কতা:*\n${lowStockWarnings.join('\n')}` : '');

  if (salesNotificationsEnabled && whatsappService.CONFIG.token) {
    try {
      const ownerRes = await whatsappService.sendTextWithTemplateFallback(ownerPhone, ownerMsg);
      results.whatsappOwner = ownerRes.mode || 'sent';
    } catch (e) {
      results.whatsappOwner = `error: ${e.message}`;
    }

    try {
      const custRes = await whatsappService.sendOrderAlert(orderRecord.customer.phone, {
        orderId: orderRecord.orderId,
        customerName: orderRecord.customer.name,
        deliveryDate: orderRecord.deliveryZone === 'INSIDE_DHAKA' ? '২৪ ঘণ্টা' : '২-৩ কর্মদিবস'
      });
      results.whatsappCustomer = custRes?.messages?.[0]?.id ? 'sent' : (custRes?.disabled ? 'disabled' : 'skipped');
    } catch (e) {
      results.whatsappCustomer = `error: ${e.message}`;
    }
  }

  try {
    const tgText = telegramBot.formatOrderNotification(orderRecord);
    const tgRes = await telegramBot.sendTelegramNotification(tgText);
    results.telegram = tgRes.success ? 'sent' : tgRes.reason || 'skipped';
  } catch (e) {
    results.telegram = `error: ${e.message}`;
  }

  try {
    const mailRes = await emailService.sendOrderConfirmationEmail(orderRecord, invoiceHtml);
    results.email = mailRes.success ? mailRes.mode || 'sent' : mailRes.reason || 'skipped';
  } catch (e) {
    results.email = `error: ${e.message}`;
  }

  return results;
}

/**
 * POST /api/orders
 * সম্পূর্ণ অর্ডার প্লেসমেন্ট, স্টক ভ্যালিডেশন, কুপন/ডেলিভারি হিসাব, ইনভয়েস ও অটোমেশন ট্রিগার
 */
router.post('/', async (req, res) => {
  const {
    customer,
    items,
    paymentMethod = 'cod',
    district = 'ঢাকা',
    deliveryArea = '',
    couponCode = '',
    reservationId = ''
  } = req.body || {};

  if (!customer || !customer.name || !customer.phone || !customer.address) {
    return res.status(400).json({ success: false, message: 'গ্রাহকের নাম, ফোন ও ঠিকানা আবশ্যক।' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'অর্ডার করার জন্য কার্টে পণ্য নির্বাচন করুন।' });
  }

  // ১. পণ্যের তালিকা, সার্ভার-সাইড ভ্যারিয়েন্ট মূল্য, ওজন ও স্টক যাচাই
  const catalog = dbPersistence.getProducts();
  const validatedItems = [];
  let subTotal = 0;
  let totalWeight = 0;

  for (const it of items) {
    if (!it || !it.id) {
      return res.status(400).json({ success: false, message: 'কার্টের প্রতিটি পণ্যের আইডি প্রদান আবশ্যক।' });
    }

    const itemIdKey = String(it.id).trim();
    const catalogItem = catalog.find(
      (p) => p.id === itemIdKey || p.sku === itemIdKey || (Array.isArray(p.aliases) && p.aliases.includes(itemIdKey))
    );
    if (!catalogItem) {
      return res.status(400).json({ success: false, message: `পণ্য আইডি "${it.id}" অবৈধ বা ক্যাটালগে বিদ্যমান নেই!` });
    }

    const qty = parseInt(it.qty, 10);
    if (isNaN(qty) || qty < 1 || qty > 100) {
      return res.status(400).json({
        success: false,
        message: `পণ্য "${catalogItem.title}"-এর জন্য সঠিক পরিমাণ (১ থেকে ১০০) প্রদান করুন!`
      });
    }

    const availableStock = dbPersistence.getStock(catalogItem.id);
    if (availableStock < qty) {
      return res.status(400).json({
        success: false,
        message: `দুঃখিত, "${catalogItem.title}" পর্যাপ্ত স্টকে নেই! (উপলব্ধ: ${availableStock}টি, অনুরোধ: ${qty}টি)`
      });
    }

    const resolvedVariant = resolveVariantSelection(catalogItem, it.variant);
    const unitPrice = Number(resolvedVariant.price || catalogItem.price);
    const weightKg = Number(resolvedVariant.weightKg || catalogItem.weightKg || 0.5);
    const itemTotal = unitPrice * qty;

    validatedItems.push({
      id: catalogItem.id,
      sku: catalogItem.sku,
      title: catalogItem.title,
      variant: resolvedVariant.label,
      price: unitPrice,
      qty,
      weight: weightKg,
      total: itemTotal
    });

    subTotal += itemTotal;
    totalWeight += weightKg * qty;
  }

  // ২. ডাইনামিক শিপিং হিসাব (৭০ / ১২০ / ১৭০)
  const destType = getDestinationType(district, deliveryArea);
  const shipping = shippingEngine.calculateShipping('STEADFAST', destType, Math.max(0.5, totalWeight));
  let shippingCost = shipping.totalShippingCost;

  // ৩. কুপন কোড যাচাই ও ছাড় প্রয়োগ
  let couponDiscount = 0;
  let appliedCouponCode = null;
  let freeShippingApplied = false;

  if (couponCode && String(couponCode).trim()) {
    const couponResult = couponService.applyCoupon(String(couponCode), subTotal, shippingCost);
    if (!couponResult.success) {
      return res.status(400).json({ success: false, message: couponResult.message });
    }
    appliedCouponCode = couponResult.code;
    if (couponResult.freeShippingApplied) {
      freeShippingApplied = true;
      shippingCost = 0;
    } else {
      couponDiscount = Number(couponResult.discountAmount ?? couponResult.discount ?? 0) || 0;
    }
  }

  // ৪. ৩% অনলাইন অগ্রিম ছাড় ও COD ১০ টাকা হ্যান্ডলিং ফি
  const adjustedSubtotal = Math.max(0, subTotal - couponDiscount);
  const pMethod = String(paymentMethod).toUpperCase() === 'COD' ? 'COD' : 'ONLINE';
  const pricing = CheckoutPricingService.calculateCheckoutSummary(adjustedSubtotal, shippingCost, pMethod);

  const orderId = `ORD-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
  const orderDateBn = new Date().toLocaleDateString('bn-BD', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Dhaka'
  });

  const orderRecord = {
    orderId,
    customer: {
      name: String(customer.name).trim(),
      phone: String(customer.phone).trim(),
      address: String(customer.address).trim(),
      email: customer.email ? String(customer.email).trim() : ''
    },
    items: validatedItems,
    district,
    deliveryZone: destType,
    totalWeightKg: Math.round(totalWeight * 100) / 100,
    subTotal,
    couponCode: appliedCouponCode,
    couponDiscount,
    freeShippingApplied,
    shippingCost,
    onlineDiscount: pricing.incentives.advanceDiscountAmount,
    codFee: pricing.incentives.codHandlingFee,
    totalPayable: pricing.finalPayable,
    paymentMethod: pMethod,
    paymentStatus: pMethod === 'ONLINE' ? 'PENDING' : 'COD_UNPAID',
    orderStatus: 'ORDER_PLACED',
    courierName: 'Steadfast Courier',
    consignmentId: null,
    trackingUrl: null,
    createdAt: orderDateBn,
    createdAtIso: new Date().toISOString()
  };

  // ৫. স্টক হ্রাস ও লো-স্টক অ্যালার্ট চেক
  const lowStockWarnings = [];
  const inventoryAlert = new InventoryAlertService(5);
  for (const it of validatedItems) {
    const prod = dbPersistence.findProduct(it.id);
    const prevStock = dbPersistence.getStock(it.id);
    inventoryAlert.registerItem(it.id, {
      title: it.title,
      initialStock: prevStock,
      threshold: prod?.threshold || 5
    });
    const saleCheck = inventoryAlert.recordSale(it.id, it.qty);
    dbPersistence.updateStock(it.id, -it.qty);
    if (saleCheck.alert) {
      lowStockWarnings.push(saleCheck.alert.message);
    }
  }

  if (reservationId && cartRoutes.stockService) {
    cartRoutes.stockService.confirmOrder(reservationId);
  }

  // ৬. স্থায়ী ডাটাবেজে সংরক্ষণ
  dbPersistence.saveOrder(orderRecord);

  // ৭. সঠিক কী-সহ প্রফেশনাল HTML ইনভয়েস তৈরি
  const totalDiscountForInvoice = couponDiscount + pricing.incentives.advanceDiscountAmount;
  const invoiceHtml = invoiceService.generateInvoiceHtml({
    invoiceNo: orderId,
    orderDate: orderDateBn,
    customer: orderRecord.customer,
    paymentMethod: pMethod,
    paymentStatus: orderRecord.paymentStatus,
    items: validatedItems.map((it) => ({
      title: it.title,
      variant: it.variant,
      quantity: it.qty,
      unitPrice: it.price,
      totalPrice: it.total
    })),
    subTotal,
    shippingCost,
    discountAmount: totalDiscountForInvoice,
    codFee: pricing.incentives.codHandlingFee,
    totalPayable: pricing.finalPayable
  });

  // ৮. অনলাইন পেমেন্ট হলে SSLCommerz সেশন তৈরি
  let paymentSession = null;
  if (pMethod === 'ONLINE') {
    try {
      const origin = req.headers.origin || `${req.protocol}://${req.get('host')}`;
      paymentSession = await sslcommerz.initiatePayment({
        orderId,
        subTotal,
        shippingCost,
        discountAmount: totalDiscountForInvoice,
        totalPayable: pricing.finalPayable,
        customer: orderRecord.customer,
        baseUrl: origin
      });
    } catch (err) {
      paymentSession = { success: false, message: err.message };
    }
  }

  // ৯. মাল্টি-চ্যানেল অটোমেশন ডিসপ্যাচ (WhatsApp, Telegram, Email)
  const dryRun = req.headers['x-test-dry-run'] === 'true';
  const automations = await dispatchPostOrderAutomations(orderRecord, invoiceHtml, lowStockWarnings, dryRun);

  res.status(201).json({
    success: true,
    message: 'অর্ডার সফলভাবে গৃহীত হয়েছে!',
    orderId,
    subTotal,
    couponDiscount,
    shippingCost,
    onlineDiscount: pricing.incentives.advanceDiscountAmount,
    codFee: pricing.incentives.codHandlingFee,
    totalPayable: pricing.finalPayable,
    paymentMethod: pMethod,
    paymentStatus: orderRecord.paymentStatus,
    trackingCode: orderId,
    paymentSession,
    automations,
    invoiceHtml
  });
});

/**
 * GET /api/orders/my
 * লগইন করা কাস্টমারের নিজের অর্ডারের তালিকা
 */
router.get('/my', authenticateToken, (req, res) => {
  const orders = dbPersistence.getOrdersByUser({
    phone: req.user?.phone,
    email: req.user?.email
  });
  res.json({
    success: true,
    count: orders.length,
    orders
  });
});

/**
 * GET /api/orders/track/:orderId
 * ৫-ধাপের লাইভ অর্ডার ট্র্যাকিং টাইমলাইন (অবৈধ অর্ডারে 404 রিটার্ন করে, PII গোপন রাখে)
 */
router.get('/track/:orderId', (req, res) => {
  const { orderId } = req.params;
  const order = dbPersistence.getOrderById(orderId);
  if (!order) {
    return res.status(404).json({
      success: false,
      message: `অর্ডার নম্বর "${orderId}" খুঁজে পাওয়া যায়নি। সঠিক অর্ডার আইডি দিয়ে পুনরায় চেষ্টা করুন।`
    });
  }

  const timeline = trackingService.generateTrackingTimeline({
    orderNumber: order.orderId || orderId,
    orderDate: order.createdAt || order.orderDate || 'আজকের তারিখ',
    status: order.orderStatus || order.status || 'ORDER_PLACED',
    courierName: order.courierName || 'Steadfast Courier',
    consignmentId: order.consignmentId || 'অপেক্ষমান (Pending Pickup)',
    riderContact: order.riderContact || 'কুরিয়ার অ্যাসাইনমেন্ট প্রক্রিয়াধীন'
  });

  res.json({
    success: true,
    orderId: order.orderId,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    totalPayable: order.totalPayable,
    timeline
  });
});

/**
 * GET /api/orders/:orderId
 * অর্ডারের সংবেদনশীল তথ্য ও ইনভয়েস ভিউ (Protected against IDOR & PII Leakage)
 */
router.get('/:orderId', authenticateToken, (req, res) => {
  const { orderId } = req.params;
  const order = dbPersistence.getOrderById(orderId);
  if (!order) {
    return res.status(404).json({ success: false, message: 'অর্ডারটি খুঁজে পাওয়া যায়নি।' });
  }

  const isAdmin = req.user && req.user.role === 'ADMIN';
  const userPhone = req.user && req.user.phone ? String(req.user.phone).replace(/\D/g, '') : '';
  const orderPhone = order.customer && order.customer.phone ? String(order.customer.phone).replace(/\D/g, '') : '';
  const isOwner =
    (userPhone && orderPhone && (userPhone === orderPhone || userPhone.endsWith(orderPhone) || orderPhone.endsWith(userPhone))) ||
    (req.user?.email && order.customer?.email && req.user.email.toLowerCase() === order.customer.email.toLowerCase());

  if (!isAdmin && !isOwner) {
    return res.status(403).json({
      success: false,
      message: 'অননুমোদিত অ্যাক্সেস! আপনি শুধুমাত্র আপনার নিজের অর্ডারের তথ্য দেখতে পারবেন।'
    });
  }

  res.json({ success: true, order });
});

router.dispatchPostOrderAutomations = dispatchPostOrderAutomations;
module.exports = router;
