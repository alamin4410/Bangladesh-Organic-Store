/**
 * ==============================================================================
 * মাস্টার টেস্ট এক্সিকিউশন ও সিস্টেম অডিট সুইট (Master Test Suite & Audit Runner)
 * ==============================================================================
 */

const { execSync } = require('child_process');
const path = require('path');

const tests = [
  { name: 'স্টক রিজার্ভেশন ও ১০ মিনিটের লক ইঞ্জিন', file: 'test_stock_reservation.js' },
  { name: 'অনলাইন ৩% ছাড় ও COD ১০ টাকা প্রসেসিং ফি', file: 'test_checkout_pricing.js' },
  { name: 'ডাইনামিক কুরিয়ার রেট ক্যালকুলেটর (Steadfast/Pathao)', file: 'test_dynamic_shipping.js' },
  { name: 'ইনভয়েস ও মেমো জেনারেশন (লোগো, ভ্যাট ও রিটার্ন পলিসিসহ)', file: 'test_invoice.js' },
  { name: 'ইনভেন্টরি ট্র্যাকিং ও লো-স্টক অ্যালার্ট সিস্টেম', file: 'test_inventory_alert.js' },
  { name: 'এসএসএলকমার্জ (SSLCommerz) অটোমেটেড পেমেন্ট ইঞ্জিন', file: 'test_sslcommerz.js' },
  { name: 'ডিসকাউন্ট কুপন ও প্রোমো কোড ইঞ্জিন', file: 'test_coupon.js' },
  { name: 'কাস্টমার লাইভ অর্ডার ট্র্যাকিং ও টাইমলাইন', file: 'test_order_tracking.js' },
  { name: 'গুগল ও ফেসবুক ১-ক্লিক সোশ্যাল লগইন', file: 'test_social_auth.js' },
  { name: 'অ্যাডমিন আইসোলেশন ও পেমেন্ট ফ্রড ব্লকার', file: path.join('..', 'Security-Management', 'test_security_middleware.js') },
  { name: 'নিরাপত্তা অডিট ও ব্যাকডোর ভেরিফিকেশন', file: path.join('..', 'scratch', 'verify_security_fixes.js') },
  { name: 'অটোমেশন ও এআই এজেন্ট ভেরিফিকেশন (Dry-Run)', file: path.join('tests', 'test_alamin_ai_operations.js') },
  { name: 'ক্লাউডফ্লেয়ার ওয়ার্কার ও এপিআই ব্রিজ সুইট', file: path.join('tests', 'test_worker_bridge.js') },
  { name: 'ফুলস্ট্যাক Express REST API ইন্টিগ্রেশন সুইট', file: path.join('tests', 'test_fullstack_api_integration.js') }
];

console.log('======================================================================');
console.log('🚀 সম্পূর্ণ ই-কমার্স প্ল্যাটফর্ম: মাস্টার ব্যাকএন্ড, নিরাপত্তা ও অটোমেশন টেস্ট সুইট');
console.log('======================================================================\n');

let passedCount = 0;
let failedCount = 0;

for (const test of tests) {
  const filePath = path.join(__dirname, test.file);
  process.stdout.write(`⏳ টেস্ট রান হচ্ছে: ${test.name}... `);

  try {
    const startTime = Date.now();
    execSync(`node "${filePath}"`, { stdio: 'pipe', cwd: path.join(__dirname, '..') });
    const duration = Date.now() - startTime;
    console.log(`✅ [পাস] (${duration}ms)`);
    passedCount++;
  } catch (err) {
    console.log(`❌ [ব্যর্থ]`);
    if (err.stdout) console.error(err.stdout.toString());
    if (err.stderr) console.error(err.stderr.toString());
    failedCount++;
  }
}

console.log('\n======================================================================');
console.log(`📊 অডিট ফলাফল: মোট ${tests.length} টির মধ্যে ${passedCount} টি পাস, ${failedCount} টি ব্যর্থ।`);
console.log('======================================================================\n');

if (failedCount > 0) {
  process.exit(1);
}
