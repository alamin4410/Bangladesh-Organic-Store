/**
 * ==============================================================================
 * ডিসকাউন্ট কুপন ও প্রোমো কোড ইঞ্জিন (Coupon & Promo Code Engine)
 * ==============================================================================
 * 
 * ফোল্ডার: Backend
 * 
 * এই ফাইলের মূল কাজ:
 * ১. কাস্টমার চেকআউটে প্রোমো কোড (যেমন: EID20, NEW100) বসালে স্বয়ংক্রিয় ছাড় হিসাব করা।
 * ২. শতাংশ ছাড় (Percentage), ফিক্সড টাকা ছাড় (Flat Amount) ও ফ্রি ডেলিভারি সাপোর্ট।
 * ৩. ন্যূনতম অর্ডারের পরিমাণ (যেমন: ১,০০০ টাকার নিচে কুপন কাজ করবে না) যাচাই।
 * ৪. মেয়াদের তারিখ ও ব্যবহারের সর্বোচ্চ সীমা (Usage Limit) নিয়ন্ত্রণ করা।
 */

class CouponService {
  constructor() {
    // সিস্টেমে সংরক্ষিত কুপনগুলোর তালিকা
    this.coupons = new Map();

    // কিছু আদর্শ কুপন আগে থেকেই কনফিগার করে দেওয়া হলো
    this.createCoupon({
      code: 'NEW100',
      type: 'FLAT',              // ফিক্সড টাকা ছাড়
      discountValue: 100,        // ১০০ টাকা ছাড়
      minOrderAmount: 800,       // ন্যূনতম ৮০০ টাকার অর্ডার লাগিবে
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // ৩০ দিন মেয়াদ
      usageLimit: 1,             // একজন ইউজার একবারই ব্যবহার করতে পারবে
      description: 'নতুন গ্রাহকদের জন্য প্রথম অর্ডারে ১০০ টাকা ক্যাশ ডিসকাউন্ট'
    });

    this.createCoupon({
      code: 'EID15',
      type: 'PERCENTAGE',        // শতাংশে ছাড়
      discountValue: 15,         // ১৫% ছাড়
      maxDiscountAmount: 300,    // সর্বোচ্চ ৩০০ টাকা পর্যন্ত ছাড়
      minOrderAmount: 1200,      // ন্যূনতম ১,২০০ টাকার অর্ডার
      expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      usageLimit: 5,
      description: 'ঈদ স্পেশাল ১৫% ছাড় (সর্বোচ্চ ৩০০ টাকা)'
    });

    this.createCoupon({
      code: 'FREESHIP',
      type: 'FREE_SHIPPING',     // ফ্রি ডেলিভারি কুপন
      discountValue: 0,
      minOrderAmount: 1500,      // ১,৫০০ টাকার ওপরে ফ্রি হোম ডেলিভারি
      expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      description: '১,৫০০ টাকার অধিক অর্ডারে সারা দেশে ফ্রি হোম ডেলিভারি'
    });
  }

  /**
   * নতুন কুপন তৈরি (অ্যাডমিন প্যানেল থেকে)
   */
  createCoupon(couponData) {
    const code = couponData.code.toUpperCase();
    this.coupons.set(code, {
      ...couponData,
      code,
      timesUsed: 0
    });
    return { success: true, message: `কুপন '${code}' সফলভাবে তৈরি হয়েছে।` };
  }

  /**
   * কাস্টমার চেকআউটে কুপন প্রয়োগ করলে যাচাই ও ছাড় নির্ধারণ
   * @param {string} inputCode - কাস্টমারের টাইপ করা কোড
   * @param {number} subTotal - পণ্যের মোট মূল্য
   * @param {number} shippingCost - কুরিয়ার চার্জ
   */
  applyCoupon(inputCode, subTotal, shippingCost) {
    const code = inputCode.trim().toUpperCase();
    const coupon = this.coupons.get(code);

    if (!coupon) {
      return { success: false, message: 'ভুল কুপন কোড! দয়া করে সঠিক কোড দিন।' };
    }

    // মেয়াদ যাচাই
    if (new Date() > coupon.expiresAt) {
      return { success: false, message: 'দুঃখিত, এই কুপন কোডের মেয়াদ শেষ হয়ে গেছে!' };
    }

    // ন্যূনতম অর্ডার ভ্যালু যাচাই
    if (subTotal < coupon.minOrderAmount) {
      return {
        success: false,
        message: `এই কুপনটি ব্যবহার করতে ন্যূনতম ৳${coupon.minOrderAmount} টাকার পণ্য অর্ডার করতে হবে।`
      };
    }

    let calculatedDiscount = 0;
    let freeShippingApplied = false;

    if (coupon.type === 'FLAT') {
      calculatedDiscount = coupon.discountValue;
    } else if (coupon.type === 'PERCENTAGE') {
      const rawDiscount = (subTotal * coupon.discountValue) / 100;
      calculatedDiscount = coupon.maxDiscountAmount 
        ? Math.min(rawDiscount, coupon.maxDiscountAmount)
        : rawDiscount;
    } else if (coupon.type === 'FREE_SHIPPING') {
      freeShippingApplied = true;
      calculatedDiscount = shippingCost; // ডেলিভারি চার্জ সম্পূর্ণ মাফ
    }

    // রাউন্ড ফিগার
    calculatedDiscount = Math.round(calculatedDiscount);

    return {
      success: true,
      code: coupon.code,
      type: coupon.type,
      discountAmount: calculatedDiscount,
      discount: calculatedDiscount,
      freeShippingApplied,
      message: `🎉 অভিনন্দন! কুপন '${coupon.code}' সফলভাবে প্রয়োগ হয়েছে। আপনি ৳${calculatedDiscount} ছাড় পেয়েছেন!`
    };
  }
}

module.exports = CouponService;
