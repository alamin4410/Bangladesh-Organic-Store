require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();
const https = require('https');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const { loadBackendEnv, ensureJwtSecret } = require('../utils/envLoader');
loadBackendEnv();

const SocialAuthService = require('../social_auth_service');
const whatsappService = require('../services/whatsapp_service');
const { authenticateToken } = require('../middlewares/authMiddleware');

const socialAuthService = new SocialAuthService();

// ইন-মেমোরি OTP স্টোর (phone -> { code, expiresAt, attempts, createdAt })
const otpStore = new Map();

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(raw || '{}');
          if (res.statusCode >= 400 || parsed.error) {
            return reject(new Error(parsed.error?.message || parsed.error_description || `HTTP ${res.statusCode}`));
          }
          resolve(parsed);
        } catch (e) {
          reject(e);
        }
      });
    });
    req.setTimeout(6000, () => {
      req.destroy(new Error('Provider verification timeout'));
    });
    req.on('error', reject);
  });
}

function verifyHmacProof(provider, profile, signature) {
  if (!signature || !profile?.email) return false;
  const secret = process.env.AUTH_CLIENT_SECRET || ensureJwtSecret();
  const payload = `${String(provider).toUpperCase()}:${String(profile.email).toLowerCase()}:${profile.id || ''}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * POST /api/auth/social
 * গুগল ও ফেসবুক ১-ক্লিক সোশ্যাল লগইন (OAuth Token বা HMAC Proof ভেরিফিকেশনসহ)
 */
router.post('/social', async (req, res) => {
  const { provider = 'GOOGLE', idToken, accessToken, profile, profileSignature } = req.body || {};
  const prov = String(provider).toUpperCase();
  let verifiedProfile = null;

  try {
    if (prov === 'GOOGLE' && idToken) {
      const info = await fetchJson(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
      if (!info.email || info.email_verified === 'false') {
        return res.status(401).json({ success: false, message: 'গুগল টোকেন যাচাই ব্যর্থ হয়েছে।' });
      }
      if (process.env.GOOGLE_CLIENT_ID && info.aud !== process.env.GOOGLE_CLIENT_ID) {
        return res.status(401).json({ success: false, message: 'অবৈধ গুগল ক্লায়েন্ট আইডি।' });
      }
      verifiedProfile = { id: info.sub, email: info.email, name: info.name, avatar: info.picture };
    } else if (prov === 'FACEBOOK' && accessToken) {
      const info = await fetchJson(`https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${encodeURIComponent(accessToken)}`);
      if (!info.email) {
        return res.status(401).json({ success: false, message: 'ফেসবুক টোকেন থেকে ইমেইল যাচাই ব্যর্থ হয়েছে।' });
      }
      verifiedProfile = {
        id: info.id,
        email: info.email,
        name: info.name,
        avatar: info.picture?.data?.url
      };
    } else if (profile && profile.email && verifyHmacProof(prov, profile, profileSignature)) {
      verifiedProfile = profile;
    } else {
      return res.status(401).json({
        success: false,
        message: 'সোশ্যাল লগইনের জন্য বৈধ OAuth টোকেন (idToken / accessToken) অথবা ক্রিপ্টোগ্রাফিক সিগনেচার আবশ্যক।'
      });
    }
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: `সোশ্যাল প্রোভাইডার ভেরিফিকেশন ব্যর্থ: ${err.message}`
    });
  }

  const result = await socialAuthService.handleSocialLogin(prov, verifiedProfile);

  if (result.success) {
    const token = jwt.sign(
      {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: 'CUSTOMER'
      },
      ensureJwtSecret(),
      { expiresIn: '30d' }
    );

    res.cookie('customer_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    return res.json({
      success: true,
      message: `${prov} দিয়ে সফলভাবে লগইন হয়েছে!`,
      token,
      user: result.user
    });
  }

  res.status(400).json(result);
});

/**
 * POST /api/auth/otp/send
 * দ্রুত ৪-ডিজিট OTP পাঠানো (Cryptographically Secure + Rate Limited + WhatsApp Delivery)
 */
router.post('/otp/send', async (req, res) => {
  const { phone } = req.body || {};
  const cleanPhone = whatsappService.cleanPhone(phone);
  if (!cleanPhone || cleanPhone.length < 11) {
    return res.status(400).json({ success: false, message: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।' });
  }

  const existing = otpStore.get(cleanPhone);

  // Rate Limiting: ৬০ সেকেন্ডের মধ্যে পুনরায় ওটিপি পাঠানো ব্লক
  if (existing && Date.now() - existing.createdAt < 60 * 1000) {
    const remainingSeconds = Math.ceil((60 * 1000 - (Date.now() - existing.createdAt)) / 1000);
    return res.status(429).json({
      success: false,
      message: `অনুগ্রহ করে পুনরায় ওটিপি পাঠানোর জন্য আরও ${remainingSeconds} সেকেন্ড অপেক্ষা করুন।`
    });
  }

  const code = crypto.randomInt(1000, 10000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000;

  otpStore.set(cleanPhone, {
    code,
    expiresAt,
    attempts: 0,
    createdAt: Date.now()
  });

  let deliveryChannel = 'queued';
  const dryRun = req.headers['x-test-dry-run'] === 'true' || process.env.SKIP_EXTERNAL_NOTIFICATIONS === 'true';

  if (!dryRun && whatsappService.CONFIG.token) {
    try {
      const otpMsg = `🔐 আপনার Bangladesh Organic Store লগইন ওটিপি কোড: *${code}*\nএই কোডটি ৫ মিনিটের জন্য বৈধ। কারো সাথে শেয়ার করবেন না।`;
      const sendRes = await whatsappService.sendTextWithTemplateFallback(cleanPhone, otpMsg);
      deliveryChannel = sendRes.mode === 'text' ? 'whatsapp' : 'whatsapp_template';
    } catch (err) {
      deliveryChannel = 'sms_fallback_queued';
    }
  } else if (dryRun) {
    deliveryChannel = 'dry_run';
  }

  // Never leak OTP code in HTTP response
  res.json({
    success: true,
    channel: deliveryChannel,
    message: 'আপনার মোবাইল/হোয়াটসঅ্যাপে ৪-সংখ্যার ওটিপি কোড পাঠানো হয়েছে।'
  });
});

/**
 * POST /api/auth/otp/verify
 * ওটিপি যাচাই ও ওয়ান-ক্লিক কাস্টমার অ্যাকাউন্ট ভেরিফিকেশন (Brute Force Protected)
 */
router.post('/otp/verify', (req, res) => {
  const { phone, code, name } = req.body || {};
  const cleanPhone = whatsappService.cleanPhone(phone);
  const record = otpStore.get(cleanPhone);

  if (!record) {
    return res.status(400).json({
      success: false,
      message: 'কোনো ওটিপি অনুরোধ পাওয়া যায়নি। অনুগ্রহ করে প্রথমে ওটিপি পাঠান।'
    });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(cleanPhone);
    return res.status(400).json({
      success: false,
      message: 'ওটিপির মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে নতুন ওটিপি চান।'
    });
  }

  // Brute Force Attack Prevention: ৩ বারের বেশি ভুল প্রচেষ্টা হলে ওটিপি বাতিল
  if (record.code !== String(code || '').trim()) {
    record.attempts += 1;
    if (record.attempts >= 3) {
      otpStore.delete(cleanPhone);
      return res.status(400).json({
        success: false,
        message: 'অতিরিক্ত ভুল ওটিপি দেওয়ার কারণে এই ওটিপি কোডটি স্বয়ংক্রিয়ভাবে বাতিল করা হয়েছে। নতুন ওটিপি পাঠান।'
      });
    }
    return res.status(400).json({
      success: false,
      message: `ভুল ওটিপি কোড! আর ${3 - record.attempts} বার চেষ্টা করতে পারবেন।`
    });
  }

  otpStore.delete(cleanPhone);

  const user = {
    phone: cleanPhone,
    name: (name && String(name).trim()) || 'সম্মানিত ক্রেতা',
    role: 'CUSTOMER'
  };

  const token = jwt.sign(user, ensureJwtSecret(), { expiresIn: '30d' });

  res.cookie('customer_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60 * 1000
  });

  res.json({
    success: true,
    message: 'মোবাইল নম্বর সফলভাবে যাচাই হয়েছে!',
    token,
    user
  });
});

/**
 * GET /api/auth/me
 */
router.get('/me', authenticateToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

/**
 * POST /api/auth/logout
 */
router.post('/logout', (req, res) => {
  res.clearCookie('customer_token');
  res.json({ success: true, message: 'সাইন আউট সম্পন্ন হয়েছে।' });
});

module.exports = router;
