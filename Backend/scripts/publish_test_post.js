const engine = require('../facebook_automation_engine');

const testPost = `🚀 শুভ সূচনা! "Al-Amin AI-Automation." এখন সম্পূর্ণ অ্যান্টিগ্রাভিটি অটোনোমাস এআই এজেন্টের সাথে লাইভ সংযুক্ত।

আমাদের পেজ ও ব্যবসায়িক কার্যক্রম এখন থেকে আরও দ্রুত ও স্বয়ংক্রিয়ভাবে পরিচালিত হবে:
✅ ২৪/৭ স্বয়ংক্রিয় কাস্টমার মেসেঞ্জার সাপোর্ট
✅ স্মার্ট কমেন্ট রেসপন্স ও লিড সংগ্রহ
✅ ইনস্ট্যান্ট হোয়াটসঅ্যাপ ক্লাউড অর্ডার নোটিফিকেশন

ভবিষ্যতের আধুনিক এআই বিজনেস অটোমেশনের পথে আমাদের এই নতুন যাত্রা শুরু হলো। সবাইকে সাথে থাকার জন্য আন্তরিক ধন্যবাদ! ✨

#AlaminAIAutomation #AIAgents #BusinessAutomation #SmartTech #Bangladesh`;

async function main() {
  console.log("Publishing live test post to Facebook Page...");
  try {
    const res = await engine.publishPagePost(testPost);
    console.log("SUCCESS:", JSON.stringify(res, null, 2));
  } catch (err) {
    console.error("ERROR:", err.message);
  }
}

main();
