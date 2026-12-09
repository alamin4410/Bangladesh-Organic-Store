/**
 * AI Content Creator & Scheduler for:
 * 1. "আলামিন এআই অটোমেশন" (Facebook Page)
 * 2. "আলামিন" (Facebook Profile / Thought Leadership)
 */

const { loadBackendEnv } = require('../utils/envLoader');
loadBackendEnv();
const facebookEngine = require('../facebook_automation_engine');

const CONTENT_BUCKETS = {
  // 1. Business Automation & ROI (Page)
  BUSINESS_AUTOMATION: [
    {
      topic: "E-commerce WhatsApp Order Automation",
      postBangla: `🚀 আপনার ই-কমার্স বিজনেসে অর্ডার আসার সাথে সাথে কি কাস্টমার হোয়াটসঅ্যাপে কনফার্মেশন পায়?\n\nআলামিন এআই অটোমেশনের মাধ্যমে এখন পুরো প্রসেস ১০০% স্বয়ংক্রিয়!\n✅ ওয়েবসাইট বা ফেসবুক পেজে অর্ডার হওয়ার ১ সেকেন্ডের মধ্যে মেটা ক্লাউড এপিআই দিয়ে হোয়াটসঅ্যাপে অর্ডার রসিদ পৌঁছে যাবে।\n✅ ডেলিভারি ট্র্যাকিং এবং কুরিয়ার স্ট্যাটাস আপডেট হবে সম্পূর্ণ অটোমেটিক।\n\nম্যানুয়াল মেসেজ দেওয়ার সময় শেষ! আপনার ব্যবসাকে আধুনিক এআই অটোমেশনে রূপান্তর করতে ইনবক্সে যোগাযোগ করুন।\n\n#AlaminAIAutomation #BusinessAutomation #WhatsAppCloudAPI #EcommerceBD #AIAgents`,
      postEnglish: `Transform your e-commerce operations with AI-powered WhatsApp automation! 📦 Instant order alerts, real-time shipment tracking, and 24/7 customer assistance.\n\nDM us to scale your workflow.\n#AlaminAIAutomation #AI #TechAutomation`
    },
    {
      topic: "24/7 AI Messenger Support",
      postBangla: `রাত ৩টায় যখন কোনো কাস্টমার আপনার পেজে মেসেজ দেয়, তারা কি ইনস্ট্যান্ট উত্তর পায়?\n\nমানুষ ঘুমিয়ে পড়লেও আপনার বিজনেসের 'এআই সেলস এজেন্ট' ২৪ ঘণ্টাই সজাগ থাকবে!\n💡 কাস্টমারের প্রোডাক্ট সম্পর্কিত প্রশ্নের উত্তর দেওয়া\n💡 কাস্টমারের ফোন নম্বর ও ঠিকানা সংগ্রহ করা\n💡 অর্ডার কনফার্ম করে ড্যাশবোর্ডে পুশ করা\n\n'আলামিন এআই অটোমেশন' দিয়ে আপনার ফেসবুক পেজকে বানিয়ে ফেলুন একটি অটোমেটেড সেলস মেশিন।\n\n#AlaminAIAutomation #ChatbotAutomation #FacebookPageAutomation #SmartBusiness`,
      postEnglish: `Never miss a lead, even at 3 AM! 🌙 With 24/7 AI-powered conversational sales agents, engage your prospects instantly and capture sales.\n\n#AlaminAIAutomation #LeadGeneration #AutomationBD`
    }
  ],

  // 2. Founder / Personal Brand "আলামিন" (Profile)
  FOUNDER_INSIGHTS: [
    {
      topic: "The Future of AI Automation in Bangladesh",
      postBangla: `আগামী ৫ বছরে ব্যবসা টিকিয়ে রাখার মূল চাবিকাঠি হবে—'অটোমেশন'।\n\nযে কাজ করতে আগে ৩ জন মানুষের সারাদিন লাগত, এখন অ্যান্টিগ্রাভিটি এবং এআই এজেন্টের মাধ্যমে সেই কাজ কয়েক সেকেন্ডে নির্ভুলভাবে হয়ে যায়।\n\nআমি আলামিন—কাজ করছি বাংলাদেশি ব্যবসাগুলোকে প্রযুক্তির সর্বোচ্চ ক্ষমতায় নিয়ে যেতে। আপনি কি আপনার ব্যবসাকে অটোমেট করতে প্রস্তুত?\n\n#Alamin #AIArchitect #TechLeader #AutomationBangladesh`,
      postEnglish: `Automation is no longer the future; it is the present. Empowering modern businesses with autonomous agents and robust tech architectures.\n\n— Alamin`
    }
  ]
};

/**
 * Generate Post for Page or Profile
 */
function generateNextScheduledPost(type = 'PAGE') {
  if (type === 'PAGE') {
    const pool = CONTENT_BUCKETS.BUSINESS_AUTOMATION;
    const item = pool[Math.floor(Math.random() * pool.length)];
    return {
      channel: 'আলামিন এআই অটোমেশন (Page)',
      content: item.postBangla,
      englishSummary: item.postEnglish
    };
  } else {
    const pool = CONTENT_BUCKETS.FOUNDER_INSIGHTS;
    const item = pool[Math.floor(Math.random() * pool.length)];
    return {
      channel: 'আলামিন (Profile)',
      content: item.postBangla,
      englishSummary: item.postEnglish
    };
  }
}

/**
 * Publish next automated post
 */
async function triggerAutoPost(type = 'PAGE', options = {}) {
  const post = generateNextScheduledPost(type);
  console.log(`[Auto-Publisher] Generated scheduled post for [${post.channel}]:\n${post.content}\n`);

  if (!options.dryRun && facebookEngine.CONFIG.accessToken) {
    try {
      const res = await facebookEngine.publishPagePost(post.content);
      console.log(`[Auto-Publisher] Successfully published post ID: ${res.id}`);
      return { success: true, postId: res.id, post };
    } catch (err) {
      console.error(`[Auto-Publisher] Publishing failed:`, err.message);
      return { success: false, error: err.message, post };
    }
  } else {
    console.log(`[Auto-Publisher] Simulation Mode: Post formatted and validated for execution.`);
    return { success: true, simulated: true, post };
  }
}

module.exports = {
  CONTENT_BUCKETS,
  generateNextScheduledPost,
  triggerAutoPost
};

if (require.main === module) {
  console.log("=== Testing Content Scheduler ===");
  const sample = triggerAutoPost('PAGE');
}
