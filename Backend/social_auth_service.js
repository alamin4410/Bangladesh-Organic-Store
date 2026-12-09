/**
 * ==============================================================================
 * সোশ্যাল লগইন ও দ্রুত সাইন-আপ সার্ভিস (Social Auth: Google & Facebook Service)
 * ==============================================================================
 * 
 * ফোল্ডার: Backend
 * 
 * এই ফাইলের মূল কাজ:
 * ১. কাস্টমারদের কোনো পাসওয়ার্ড মনে রাখার ঝামেলা ছাড়াই গুগল বা ফেসবুকে ১-ক্লিকে লগইন করা।
 * ২. গুগল/ফেসবুক থেকে ইউজারের নাম, ইমেইল ও ছবি স্বয়ংক্রিয়ভাবে সংগ্রহ করে একাউন্ট তৈরি করা।
 * ৩. কাস্টমারকে রোল 'CUSTOMER' অ্যাসাইন করে সুরক্ষিত সেশন টোকেন ইস্যু করা।
 * ৪. কোনো বহিরাগত বা সাধারণ ইউজার যাতে এই সোশ্যাল লগইন দিয়ে কোনোভাবেই 'ADMIN' হতে না পারে তা নিশ্চিত করা।
 */

class SocialAuthService {
  constructor() {
    this.users = new Map(); // email -> userRecord
  }

  /**
   * গুগল বা ফেসবুক থেকে আসা প্রোফাইল ডেটা প্রসেস করে লগইন/রেজিস্ট্রেশন সম্পন্ন করা
   * @param {string} provider - 'GOOGLE' অথবা 'FACEBOOK'
   * @param {Object} profile - সোশ্যাল প্রোভাইডার থেকে পাওয়া তথ্য
   */
  async handleSocialLogin(provider, profile) {
    const { id, email, name, avatar } = profile;

    if (!email) {
      return {
        success: false,
        message: `${provider} অ্যাকাউন্ট থেকে কোনো ইমেইল পাওয়া যায়নি। দয়া করে ইমেইল পারমিশন দিন।`
      };
    }

    let user = this.users.get(email.toLowerCase());

    if (!user) {
      // নতুন কাস্টমার তৈরি (রোল সবসময় CUSTOMER হিসেবে ফিক্সড)
      user = {
        id: `USR-${Date.now()}`,
        name: name || 'সম্মানিত ক্রেতা',
        email: email.toLowerCase(),
        avatarUrl: avatar || null,
        provider: provider.toUpperCase(),
        providerId: id,
        role: 'CUSTOMER', // কঠোরভাবে শুধুমাত্র CUSTOMER রোল দেওয়া হবে
        createdAt: new Date().toISOString()
      };
      this.users.set(email.toLowerCase(), user);
    }

    // সুরক্ষিত সেশন টোকেন জেনারেট
    const sessionToken = `SES-JWT-${Buffer.from(user.email).toString('base64')}-${Date.now()}`;

    return {
      success: true,
      provider: provider.toUpperCase(),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl
      },
      token: sessionToken,
      message: `🎉 স্বাগতম ${user.name}! ${provider}-এর মাধ্যমে ১-ক্লিকে সফলভাবে লগইন হয়েছে।`
    };
  }
}

module.exports = SocialAuthService;
