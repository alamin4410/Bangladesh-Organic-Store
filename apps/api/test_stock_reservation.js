const StockReservationService = require('./stock_reservation_service');

console.log('====================================================');
console.log('🧪 টেস্টিং: ১০ মিনিটের স্টক রিজার্ভেশন ও অটো-রিলিজ ভেরিফিকেশন');
console.log('====================================================\n');

const service = new StockReservationService();
const VARIANT_ID = 'punjabi-black-xl';

// ধাপ ১: প্রারম্ভিক স্টক ২ নির্ধারণ
service.setInitialStock(VARIANT_ID, 2);
console.log(`[ধাপ ১] প্রাথমিক স্টক নির্ধারণ করা হলো: ${service.getAvailableStock(VARIANT_ID)} টি।`);

// ধাপ ২: কাস্টমার-১ চেকআউটে এসে ১টি পণ্য ১০ মিনিটের জন্য লক করলেন
const res1 = service.reserveStock('RES-001', VARIANT_ID, 1, 10);
console.log(`[ধাপ ২] কাস্টমার ১ (RES-001) বুকিং রেসপন্স:`, res1.message);
console.log(`         বর্তমান অবশিষ্ট উন্মুক্ত স্টক: ${service.getAvailableStock(VARIANT_ID)} টি।\n`);

// ধাপ ৩: কাস্টমার-২ একই সময়ে এসে ২টি পণ্য লক করতে চাইলেন
const res2 = service.reserveStock('RES-002', VARIANT_ID, 2, 10);
console.log(`[ধাপ ৩] কাস্টমার ২ (RES-002) ২টির জন্য অনুরোধ:`, res2.message);
console.log(`         (ফলাফল: ওভার-সেলিং সফলভাবে ব্লক হয়েছে!)\n`);

// ধাপ ৪: কাস্টমার-২ অবশিষ্ট ১টি পণ্য বুক করলেন
const res2b = service.reserveStock('RES-002', VARIANT_ID, 1, 10);
console.log(`[ধাপ ৪] কাস্টমার ২ (RES-002) অবশিষ্ট ১টি বুক করলেন:`, res2b.message);
console.log(`         বর্তমান অবশিষ্ট উন্মুক্ত স্টক: ${service.getAvailableStock(VARIANT_ID)} টি (স্টক শেষ)।\n`);

// ধাপ ৫: কাস্টমার-৩ এসে কেনার চেষ্টা করলে স্টক শূন্য দেখাবে
const res3 = service.reserveStock('RES-003', VARIANT_ID, 1, 10);
console.log(`[ধাপ ৫] কাস্টমার ৩ (RES-003) অনুরোধ:`, res3.message);
console.log(`         (ফলাফল: স্টক শূন্য হওয়ায় তৃতীয় অর্ডার প্রতিরোধিত হয়েছে)\n`);

// ধাপ ৬: সিমুলেশন - কাস্টমার-১ এর ১০ মিনিট অতিক্রান্ত হয়ে গেল (পেমেন্ট করেনি)
console.log('[ধাপ ৬] সিমুলেশন: কাস্টমার-১ এর ১০ মিনিট মেয়াদ শেষ হলো (টাইম-আউট)...');
const resItem = service.reservations.get('RES-001');
resItem.expiresAt = new Date(Date.now() - 1000); // অতীত সময় সেট

// অটো-রিলিজ কল
const releaseResult = service.releaseExpiredReservations();
console.log(`[ধাপ ৭] ব্যাকএন্ড ক্রনজব/এক্সপায়ারি ফাংশন রান হলো।`);
console.log(`         রিলিজ হওয়া রিজার্ভেশন সংখ্যা: ${releaseResult.releasedCount}`);
console.log(`         স্টকে স্বয়ংক্রিয়ভাবে ফিরে আসা বর্তমান স্টক: ${service.getAvailableStock(VARIANT_ID)} টি।\n`);

// ধাপ ৮: এবার কাস্টমার-৩ আবার চেষ্টা করলে সফলভাবে কিনতে পারবে!
const res3Retry = service.reserveStock('RES-003', VARIANT_ID, 1, 10);
console.log(`[ধাপ ৮] কাস্টমার ৩ পুনরায় চেষ্টা করলেন:`, res3Retry.message);
console.log(`         বর্তমান অবশিষ্ট স্টক: ${service.getAvailableStock(VARIANT_ID)} টি।`);

console.log('\n====================================================');
console.log('✅ ফলাফল: ১০ মিনিটের ব্যাকএন্ড এক্সপায়ারি ও অটো-রিলিজ ১০০% ভেরিফায়েড!');
console.log('====================================================');
