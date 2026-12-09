/**
 * WhatsApp Cloud API Webhook & Automation Routes
 * Handles Meta WhatsApp Webhook Verification, Incoming Customer Auto-Reply,
 * Order Tracking Lookup, and CRM Lead Sync.
 */

require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();

const { loadBackendEnv } = require('../utils/envLoader');
loadBackendEnv();

const whatsappService = require('../services/whatsapp_service');
const agencyHub = require('../agency_automation_hub');
const dbPersistence = require('../db_persistence');
const { verifyMetaSignature } = require('./facebookWebhookRoutes');

function getVerifyToken() {
  return process.env.WHATSAPP_VERIFY_TOKEN || process.env.FACEBOOK_VERIFY_TOKEN || 'alamin_ai_automation_secret_verify_token_2026';
}

/**
 * GET /api/whatsapp/webhook
 * Meta WhatsApp Webhook Verification
 */
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === getVerifyToken()) {
      console.log('[WhatsApp Webhook] Verified successfully with Meta!');
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  }
  return res.sendStatus(400);
});

/**
 * POST /api/whatsapp/webhook
 * Incoming WhatsApp Cloud API messages
 */
router.post('/webhook', async (req, res) => {
  const sigCheck = verifyMetaSignature(req);
  if (!sigCheck.verified) {
    return res.status(401).json({ success: false, message: sigCheck.reason });
  }

  const body = req.body || {};
  const dryRun = req.headers['x-test-dry-run'] === 'true';

  if (body.object === 'whatsapp_business_account' && Array.isArray(body.entry)) {
    res.status(200).send('EVENT_RECEIVED');

    for (const entry of body.entry) {
      if (!Array.isArray(entry.changes)) continue;
      for (const change of entry.changes) {
        const value = change.value || {};
        const contacts = Array.isArray(value.contacts) ? value.contacts : [];
        const messages = Array.isArray(value.messages) ? value.messages : [];
        const statuses = Array.isArray(value.statuses) ? value.statuses : [];

        // Handle Status Callbacks (delivered, read, failed, 131047 24h window hold/drop)
        for (const statusObj of statuses) {
          handleWhatsAppStatusUpdate(statusObj);
        }

        for (const msg of messages) {
          const fromPhone = msg.from;
          const contactName = contacts[0]?.profile?.name || 'WhatsApp Customer';
          const textBody = msg.text?.body || '';

          if (!fromPhone || !textBody) continue;

          await handleIncomingWhatsAppMessage(fromPhone, contactName, textBody, dryRun);
        }
      }
    }
  } else {
    res.sendStatus(404);
  }
});

async function handleIncomingWhatsAppMessage(fromPhone, contactName, textBody, dryRun = false) {
  const lower = String(textBody).toLowerCase();
  let reply = '';

  const orderMatch = String(textBody).match(/ORD-\d{4}-\d{4,6}/i);
  if (orderMatch) {
    const order = dbPersistence.getOrderById(orderMatch[0].toUpperCase());
    if (order) {
      reply = `📦 অর্ডার *#${order.orderId}*-এর বর্তমান স্ট্যাটাস: *${order.orderStatus}*\n💳 পেমেন্ট: ${order.paymentStatus}\n🚚 কুরিয়ার: ${order.courierName || 'Steadfast'} (${order.consignmentId || 'প্রস্তুত হচ্ছে'})`;
    } else {
      reply = `দুঃখিত, অর্ডার নম্বর *${orderMatch[0]}* খুঁজে পাওয়া যায়নি। সঠিক অর্ডার নম্বর পাঠান।`;
    }
  } else if (/hi|hello|assalam|সালাম|হেলো/.test(lower)) {
    reply = `আসসালামু আলাইকুম ${contactName}! 🌿 *Bangladesh Organic Store* ও *Alamin AI Automation*-এ আপনাকে স্বাগতম।\n\nঅর্ডার ট্র্যাক করতে আপনার অর্ডার নম্বর (যেমন: ORD-2026-12345) লিখুন অথবা ভিজিট করুন:\nhttps://bangladesh.organic-store.workers.dev`;
  } else {
    reply = `ধন্যবাদ ${contactName}! আপনার বার্তাটি আমাদের অটোমেশন টিম গ্রহণ করেছে। দ্রুত উত্তর ও সহায়তার জন্য কল/মেসেজ করুন: +880 1613-295859`;
  }

  await agencyHub.captureLead(
    {
      name: contactName,
      phone: fromPhone,
      channel: 'WhatsApp Cloud API',
      inquiry: textBody
    },
    { dryRun }
  );

  if (!dryRun && whatsappService.CONFIG.token) {
    try {
      await whatsappService.sendTextMessage(fromPhone, reply);
    } catch (err) {
      console.warn('[WhatsApp Webhook] Reply error:', err.message);
    }
  }
}

const recentStatusEvents = [];

/**
 * Status Callback Handler for WhatsApp Cloud API message delivery updates
 * Logs delivery errors such as Meta 24-hour window holds/drops (Code 131047).
 */
function handleWhatsAppStatusUpdate(statusObj) {
  if (!statusObj) return null;
  const msgId = statusObj.id || 'unknown';
  const recipient = statusObj.recipient_id || 'unknown';
  const status = statusObj.status || 'unknown';
  const timestamp = statusObj.timestamp || Math.floor(Date.now() / 1000);

  const parsed = {
    id: msgId,
    recipient,
    status,
    timestamp,
    isWindowError: false,
    errors: []
  };

  if (status === 'failed' || (Array.isArray(statusObj.errors) && statusObj.errors.length > 0)) {
    const errors = Array.isArray(statusObj.errors) ? statusObj.errors : [];
    for (const err of errors) {
      const code = err.code || err.error_code || 'unknown';
      const title = err.title || '';
      const message = err.message || '';
      const details = err.error_data?.details || '';

      const isWindow = code === 131047 || /24\s*hour|re-?engagement|outside.*window/i.test(message || title || details);
      if (isWindow) {
        parsed.isWindowError = true;
      }

      parsed.errors.push({ code, title, message, details, isWindowError: isWindow });

      console.error(
        `[WhatsApp Status Error] Message ${msgId} to ${recipient} FAILED — Code: ${code}, Title: "${title}", Message: "${message}"${details ? `, Details: "${details}"` : ''}`
      );

      if (isWindow) {
        console.warn(
          `[WhatsApp Status Warning] ⚠️ Meta 24-hour customer window expired for ${recipient} (Error 131047). Freeform message held/dropped by Meta. Customer must re-engage or a pre-approved utility/marketing template must be used.`
        );
      }
    }
  } else {
    console.log(
      `[WhatsApp Status Callback] Message ${msgId} to ${recipient} status updated: ${status.toUpperCase()} (timestamp: ${timestamp})`
    );
  }

  recentStatusEvents.unshift(parsed);
  if (recentStatusEvents.length > 50) {
    recentStatusEvents.pop();
  }

  return parsed;
}

/**
 * GET /api/whatsapp/status
 */
router.get('/status', async (req, res) => {
  const live = await whatsappService.verifyConnection();
  res.json({
    status: live.healthy ? 'ACTIVE' : 'ERROR',
    phoneNumberId: whatsappService.CONFIG.phoneNumberId,
    wabaId: whatsappService.CONFIG.wabaId,
    configured: Boolean(whatsappService.CONFIG.token),
    liveConnection: live,
    verifyTokenConfigured: Boolean(getVerifyToken()),
    recentStatusEvents: recentStatusEvents.slice(0, 10)
  });
});

router.handleWhatsAppStatusUpdate = handleWhatsAppStatusUpdate;
router.getRecentStatusEvents = () => [...recentStatusEvents];
router.clearStatusEvents = () => { recentStatusEvents.length = 0; };
router.handleIncomingWhatsAppMessage = handleIncomingWhatsAppMessage;
module.exports = router;
