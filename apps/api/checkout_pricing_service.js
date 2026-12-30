/**
 * Checkout Pricing & Incentive Engine
 * Handles payment discounts (3% for advance payment) and COD handling fee (10 BDT).
 */

class CheckoutPricingService {
  /**
   * অর্ডার ক্যালকুলেশন
   * @param {number} subTotal - পণ্যের মোট মূল্য
   * @param {number} shippingCost - কুরিয়ার ডেলিভারি চার্জ
   * @param {string} paymentMethod - 'ONLINE' (বিকাশ/নগদ/কার্ড) অথবা 'COD' (ক্যাশ অন ডেলিভারি)
   */
  static calculateCheckoutSummary(subTotal, shippingCost, paymentMethod) {
    let advanceDiscount = 0;
    let codHandlingFee = 0;

    if (paymentMethod === 'ONLINE') {
      // অগ্রিম অনলাইন পেমেন্টে ফ্ল্যাট ৩% ডিসকাউন্ট
      advanceDiscount = Math.round((subTotal * 0.03) * 100) / 100;
    } else if (paymentMethod === 'COD') {
      // ক্যাশ অন ডেলিভারিতে ১০ টাকা প্রসেসিং ফি
      codHandlingFee = 10;
    }

    const finalPayable = subTotal + shippingCost + codHandlingFee - advanceDiscount;

    return {
      subTotal,
      shippingCost,
      paymentMethod,
      incentives: {
        advanceDiscountPercent: paymentMethod === 'ONLINE' ? 3 : 0,
        advanceDiscountAmount: advanceDiscount,
        codHandlingFee: codHandlingFee
      },
      finalPayable: Math.round(finalPayable * 100) / 100,
      breakdownMessage: paymentMethod === 'ONLINE'
        ? `🎉 অগ্রিম পেমেন্টে ৩% ছাড় (-৳${advanceDiscount}) প্রযোজ্য হয়েছে!`
        : `⚠️ ক্যাশ অন ডেলিভারি প্রসেসিং ফি (+৳১০) যুক্ত হয়েছে।`
    };
  }
}

module.exports = CheckoutPricingService;
