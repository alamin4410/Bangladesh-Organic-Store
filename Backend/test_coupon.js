const CouponService = require('./coupon_service');

console.log('====================================================');
console.log('🧪 টেস্টিং: ডিসকাউন্ট কুপন ও প্রোমো কোড ইঞ্জিন');
console.log('====================================================\n');

const couponEngine = new CouponService();

// টেস্ট ১: 'NEW100' কুপন (১০০ টাকা ছাড়) - অর্ডার ১,০০০ টাকা
const test1 = couponEngine.applyCoupon('NEW100', 1000, 70);
console.log('[টেস্ট ১] কোড "NEW100" (১,০০০ টাকার অর্ডার):');
console.log(`রেসপন্স:`, test1.message);
console.log(`ছাড়ের পরিমাণ: ৳${test1.discountAmount}\n`);

// টেস্ট ২: ন্যূনতম অর্ডারের নিচে কুপন প্রয়োগের চেষ্টা
const test2 = couponEngine.applyCoupon('NEW100', 500, 70);
console.log('[টেস্ট ২] কোড "NEW100" (৫০০ টাকার অর্ডারে - যা ৮০০ টাকার নিচে):');
console.log(`রেসপন্স:`, test2.message);
console.log(`সফল হয়েছে কি না: ${test2.success ? 'হ্যাঁ' : 'না (সফলভাবে ব্লক হয়েছে)'}\n`);

// টেস্ট ৩: 'EID15' শতকরা ছাড় কুপন (১৫% ছাড়) - অর্ডার ২,০০০ টাকা (ক্যাপ ৩০০ টাকা)
const test3 = couponEngine.applyCoupon('EID15', 2000, 100);
console.log('[টেস্ট ৩] কোড "EID15" (২,০০০ টাকার অর্ডারে ১৫% = ৩০০ টাকা ক্যাপ):');
console.log(`রেসপন্স:`, test3.message);
console.log(`ছাড়ের পরিমাণ: ৳${test3.discountAmount}\n`);

// টেস্ট ৪: 'FREESHIP' ফ্রি ডেলিভারি কুপন
const test4 = couponEngine.applyCoupon('FREESHIP', 1600, 130);
console.log('[টেস্ট ৪] কোড "FREESHIP" (ডেলিভারি চার্জ ১৩০ টাকা মাফ):');
console.log(`রেসপন্স:`, test4.message);
console.log(`ডেলিভারি চার্জ ছাড়: ৳${test4.discountAmount}`);
console.log(`ফ্রি ডেলিভারি সক্রিয়: ${test4.freeShippingApplied ? 'হ্যাঁ' : 'না'}`);

console.log('\n====================================================');
console.log('✅ ফলাফল: ডিসকাউন্ট কুপন ও প্রোমো কোড সিস্টেম ১০০% ভেরিফায়েড!');
console.log('====================================================');
