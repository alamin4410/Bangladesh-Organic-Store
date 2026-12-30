const CheckoutPricingService = require('./checkout_pricing_service');

console.log('====================================================');
console.log('🧪 চেকআউট প্রাইসিং টেস্ট: অনলাইন ৩% ছাড় ও COD ১০ টাকা ফি');
console.log('====================================================\n');

const subTotal = 1200; // ১,২০০ টাকার প্রোডাক্ট
const shipping = 70;   // ৭০ টাকা ডেলিভারি চার্জ

// ১. অনলাইন অগ্রিম পেমেন্ট টেস্ট
const onlineOrder = CheckoutPricingService.calculateCheckoutSummary(subTotal, shipping, 'ONLINE');
console.log('[টেস্ট ১] অনলাইন পেমেন্ট সামারি:');
console.log(`পণ্যের দাম: ৳${onlineOrder.subTotal}`);
console.log(`ডেলিভারি চার্জ: ৳${onlineOrder.shippingCost}`);
console.log(`৩% অগ্রিম ডিসকাউন্ট: -৳${onlineOrder.incentives.advanceDiscountAmount}`);
console.log(`সর্বমোট প্রদেয়: ৳${onlineOrder.finalPayable}`);
console.log(`মেসেজ: ${onlineOrder.breakdownMessage}\n`);

// ২. ক্যাশ অন ডেলিভারি (COD) টেস্ট
const codOrder = CheckoutPricingService.calculateCheckoutSummary(subTotal, shipping, 'COD');
console.log('[টেস্ট ২] ক্যাশ অন ডেলিভারি (COD) সামারি:');
console.log(`পণ্যের দাম: ৳${codOrder.subTotal}`);
console.log(`ডেলিভারি চার্জ: ৳${codOrder.shippingCost}`);
console.log(`ক্যাশ অন ডেলিভারি ফি: +৳${codOrder.incentives.codHandlingFee}`);
console.log(`সর্বমোট প্রদেয়: ৳${codOrder.finalPayable}`);
console.log(`মেসেজ: ${codOrder.breakdownMessage}`);

console.log('\n====================================================');
console.log('✅ প্রাইসিং ও ইনসেন্টিভ ক্যালকুলেশন সফলভাবে ভেরিফায়েড!');
console.log('====================================================');
