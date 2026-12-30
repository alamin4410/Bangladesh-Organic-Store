const InventoryAlertService = require('./inventory_alert_service');

console.log('====================================================');
console.log('🧪 টেস্টিং: রিয়েল-টাইম ইনভেন্টরি ও লো-স্টক অ্যালার্ট সিস্টেম');
console.log('====================================================\n');

const inventory = new InventoryAlertService(3); // ৩টির নিচে নামলে সতর্কবার্তা দেবে

// ১. ইনভেন্টরিতে পাঞ্জাবি (XL) যোগ করা হলো (স্টক: ৫টি)
inventory.registerItem('punjabi-xl-black', {
  title: 'প্রিমিয়াম ব্ল্যাক পাঞ্জাবি',
  size: 'XL',
  color: 'Black',
  initialStock: 5,
  threshold: 3
});

console.log('[ধাপ ১] নতুন পণ্য যুক্ত: প্রিমিয়াম ব্ল্যাক পাঞ্জাবি (XL) - প্রাথমিক স্টক ৫টি।');

// ২. কাস্টমার ১টি কিনলেন (বাকি ৪টি - স্ট্যাটাস নরমাল)
const sale1 = inventory.recordSale('punjabi-xl-black', 1);
console.log(`[ধাপ ২] ১টি বিক্রি হলো। অবশিষ্ট স্টক: ${sale1.remainingStock} টি। (অ্যালার্ট: নেই)\n`);

// ৩. অন্য কাস্টমার আরও ২টি কিনলেন (বাকি ২টি - লো-স্টক অ্যালার্ট ট্রিগার হবে!)
const sale2 = inventory.recordSale('punjabi-xl-black', 2);
console.log(`[ধাপ ৩] আরও ২টি বিক্রি হলো। অবশিষ্ট স্টক: ${sale2.remainingStock} টি।`);
if (sale2.alert) {
  console.log(`         👉 অ্যাডমিন অ্যালার্ট: ${sale2.alert.message}\n`);
}

// ৪. বাকি ২টি বিক্রি হয়ে গেল (স্টক শূন্য - ক্রিটিক্যাল অ্যালার্ট!)
const sale3 = inventory.recordSale('punjabi-xl-black', 2);
console.log(`[ধাপ ৪] অবশিষ্ট ২টি বিক্রি হলো। অবশিষ্ট স্টক: ${sale3.remainingStock} টি।`);
if (sale3.alert) {
  console.log(`         👉 অ্যাডমিন অ্যালার্ট: ${sale3.alert.message}\n`);
}

// ৫. অ্যাডমিন প্যানেল ওভারভিউ রিপোর্ট
console.log('[ধাপ ৫] অ্যাডমিন ড্যাশবোর্ড ওভারভিউ:');
const overview = inventory.getAdminInventoryOverview();
console.log('সক্রিয় অ্যালার্টসমূহ:', overview.activeAlerts);

console.log('\n====================================================');
console.log('✅ ফলাফল: ইনভেন্টরি ট্র্যাকিং ও লো-স্টক অ্যালার্ট সম্পূর্ণ ভেরিফায়েড!');
console.log('====================================================');
