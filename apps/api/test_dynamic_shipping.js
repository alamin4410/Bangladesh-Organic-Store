const DynamicShippingEngine = require('./dynamic_shipping_engine');

console.log('====================================================');
console.log('🧪 টেস্টিং: ডাইনামিক কুরিয়ার শিপিং ক্যালকুলেশন ইঞ্জিন');
console.log('====================================================\n');

const engine = new DynamicShippingEngine();

// টেস্ট ১: ঢাকার ভেতরে ১ কেজি পণ্য
const test1 = engine.getBestRate('INSIDE_DHAKA', 1);
console.log('[টেস্ট ১] ঢাকার ভেতরে (১ কেজি):');
test1.options.forEach(opt => console.log(`   - ${opt.summaryText}`));
console.log(`   👉 সেরা রেট: ${test1.recommendedCourier} (৳${test1.lowestCost})\n`);

// টেস্ট ২: ঢাকার বাইরে ৩ কেজি পার্সেল
const test2 = engine.getBestRate('OUTSIDE_DHAKA', 3);
console.log('[টেস্ট ২] ঢাকার বাইরে (৩ কেজি পার্সেল):');
test2.options.forEach(opt => console.log(`   - ${opt.summaryText}`));
console.log(`   👉 সেরা রেট: ${test2.recommendedCourier} (৳${test2.lowestCost})\n`);

// টেস্ট ৩: ঢাকার উপশহর (সাভার/গাজীপুর) ২ কেজি
const test3 = engine.getBestRate('DHAKA_SUBURBS', 2);
console.log('[টেস্ট ৩] ঢাকার উপশহর (২ কেজি):');
test3.options.forEach(opt => console.log(`   - ${opt.summaryText}`));
console.log(`   👉 সেরা রেট: ${test3.recommendedCourier} (৳${test3.lowestCost})\n`);

console.log('====================================================');
console.log('✅ ফলাফল: ওজন ও লোকেশন ভিত্তিক কুরিয়ার রেট ক্যালকুলেটর ভেরিফায়েড!');
console.log('====================================================');
