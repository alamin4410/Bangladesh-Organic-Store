require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();

const dbPersistence = require('../db_persistence');
const StockReservationService = require('../stock_reservation_service');
const CheckoutPricingService = require('../checkout_pricing_service');
const DynamicShippingEngine = require('../dynamic_shipping_engine');
const CouponService = require('../coupon_service');

const stockService = new StockReservationService(dbPersistence);
const shippingEngine = new DynamicShippingEngine();
const couponService = new CouponService();

function getDestinationType(district, deliveryArea) {
  if (deliveryArea) {
    const area = String(deliveryArea).toUpperCase().trim();
    if (['INSIDE_DHAKA', 'DHAKA_SUBURBS', 'OUTSIDE_DHAKA'].includes(area)) return area;
    if (area === '70') return 'INSIDE_DHAKA';
    if (area === '120') return 'DHAKA_SUBURBS';
    if (area === '170') return 'OUTSIDE_DHAKA';
  }
  if (!district) return 'INSIDE_DHAKA';
  const d = String(district).trim().toLowerCase();
  if (d === 'ঢাকা' || d === 'dhaka' || d === 'inside_dhaka') return 'INSIDE_DHAKA';
  if (['গাজীপুর', 'নারায়ণগঞ্জ', 'সাভার', 'কেরানীগঞ্জ', 'gazipur', 'narayanganj', 'savar', 'keraniganj'].some((s) => d.includes(s))) {
    return 'DHAKA_SUBURBS';
  }
  return 'OUTSIDE_DHAKA';
}

/**
 * POST /api/cart/reserve
 * চেকআউটে কার্টের পণ্য ১০ মিনিটের জন্য লক করা (Shared with DB Persistence)
 */
router.post('/reserve', (req, res) => {
  const { reservationId, items } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'কার্টে কোনো পণ্য নেই!' });
  }

  const resId = reservationId || `RES-${Date.now()}`;
  const results = [];

  for (const item of items) {
    const product = dbPersistence.findProduct(item.id);
    if (!product) {
      results.push({ id: item.id, success: false, message: `পণ্য "${item.id}" ক্যাটালগে নেই।` });
      continue;
    }
    const lock = stockService.reserveStock(resId, product.id, item.qty || 1, 10);
    results.push({ id: product.id, sku: product.sku, ...lock });
  }

  const allSuccess = results.every((r) => r.success !== false);
  res.status(allSuccess ? 200 : 409).json({
    success: allSuccess,
    reservationId: resId,
    holdDurationMinutes: 10,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    details: results
  });
});

/**
 * POST /api/cart/calculate
 * ডাইনামিক শিপিং, কুপন, ৩% অনলাইন ছাড় ও COD ১০ টাকা ফি হিসাব
 */
router.post('/calculate', (req, res) => {
  const {
    subTotal = 0,
    paymentMethod = 'online',
    district = 'ঢাকা',
    deliveryArea = '',
    weightKg = 1,
    couponCode = ''
  } = req.body || {};

  const numericSubTotal = Math.max(0, Number(subTotal) || 0);
  const destType = getDestinationType(district, deliveryArea);
  const shipping = shippingEngine.calculateShipping('STEADFAST', destType, Number(weightKg) || 1);
  let shippingCost = shipping.totalShippingCost;

  let couponDiscount = 0;
  let freeShippingApplied = false;
  let couponMessage = '';

  if (couponCode && String(couponCode).trim()) {
    const couponResult = couponService.applyCoupon(String(couponCode), numericSubTotal, shippingCost);
    couponMessage = couponResult.message;
    if (couponResult.success) {
      if (couponResult.freeShippingApplied) {
        freeShippingApplied = true;
        shippingCost = 0;
      } else {
        couponDiscount = Number(couponResult.discountAmount ?? couponResult.discount ?? 0) || 0;
      }
    }
  }

  const adjustedSubtotal = Math.max(0, numericSubTotal - couponDiscount);
  const pMethod = String(paymentMethod).toUpperCase() === 'COD' ? 'COD' : 'ONLINE';
  const pricing = CheckoutPricingService.calculateCheckoutSummary(adjustedSubtotal, shippingCost, pMethod);

  res.json({
    success: true,
    subTotal: numericSubTotal,
    couponDiscount,
    freeShippingApplied,
    couponMessage,
    shippingCost,
    deliveryZone: shipping.destinationType,
    summaryText: shipping.summaryText,
    paymentMethod: pMethod,
    onlineDiscountAmount: pricing.incentives.advanceDiscountAmount,
    codFee: pricing.incentives.codHandlingFee,
    totalPayable: pricing.finalPayable,
    note: pricing.breakdownMessage
  });
});

/**
 * POST /api/cart/coupon
 * কুপন ভ্যালিডেশন
 */
router.post('/coupon', (req, res) => {
  const { code = '', cartTotal = 0, shippingCost = 70 } = req.body || {};
  if (!String(code).trim()) {
    return res.status(400).json({ success: false, message: 'কুপন কোড প্রদান করুন।' });
  }
  const result = couponService.applyCoupon(String(code), Number(cartTotal) || 0, Number(shippingCost) || 0);
  res.json(result);
});

router.stockService = stockService;
router.getDestinationType = getDestinationType;

module.exports = router;
