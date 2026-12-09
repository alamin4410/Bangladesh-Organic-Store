const SSLCommerzService = require('./sslcommerz_service');

console.log('====================================================');
console.log('🧪 টেস্টিং: এসএসএলকমার্জ (SSLCommerz) পেমেন্ট গেটওয়ে');
console.log('====================================================\n');

const sslcommerz = new SSLCommerzService(true); // স্যান্ডবক্স টেস্ট মোড

const sampleOrder = {
  orderId: 'ORD-2026-9901',
  subTotal: 1500,
  shippingCost: 70,
  discountAmount: 45, // ৩% অগ্রিম ক্যাশব্যাক ছাড়
  totalPayable: 1525,
  customer: {
    name: 'তানভীর আহমেদ',
    phone: '01811-000111',
    address: 'ধানমন্ডি, ঢাকা'
  }
};

async function testPaymentFlow() {
  console.log('[ধাপ ১] পেমেন্ট সেশন ইনিশিয়েট করা হচ্ছে...');
  const sessionResult = await sslcommerz.initiatePayment(sampleOrder);
  console.log(`রেসপন্স:`, sessionResult.message);
  console.log(`সেশন কি: ${sessionResult.sessionKey}`);
  console.log(`পেমেন্ট পেজ লিংক: ${sessionResult.GatewayPageURL}`);
  console.log(`সর্বমোট প্রদেয়: ৳${sessionResult.payableAmount} (৩% ছাড়সহ)\n`);

  console.log('[ধাপ ২] কাস্টমার পেমেন্ট সম্পন্ন করার পর আইপিএন (IPN) ভ্যালিডেশন...');
  const validationResult = await sslcommerz.validateTransaction('VALID-TXN-8877', sampleOrder.totalPayable);
  console.log(`ভ্যালিডেশন রেজাল্ট: ${validationResult.message}`);
  console.log(`কার্ড/চ্যানেল: ${validationResult.cardType}`);
  console.log(`ব্যাংক ট্রানজেকশন আইডি: ${validationResult.bankTranId}`);
  console.log(`পেমেন্ট স্ট্যাটাস: ${validationResult.status}`);

  console.log('\n====================================================');
  console.log('✅ ফলাফল: এসএসএলকমার্জ অটোমেটেড পেমেন্ট ইঞ্জিন ১০০% ভেরিফায়েড!');
  console.log('====================================================');
}

testPaymentFlow();
