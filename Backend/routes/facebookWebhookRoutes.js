/**
 * Facebook & Instagram Webhook & Automation Routes
 * Handles Meta Webhook Verification (X-Hub-Signature-256) and Event Processing
 */

require('../utils/moduleResolver');
const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const { loadBackendEnv } = require('../utils/envLoader');
loadBackendEnv();

const facebookEngine = require('../facebook_automation_engine');
const agencyHub = require('../agency_automation_hub');

function getVerifyToken() {
  return process.env.FACEBOOK_VERIFY_TOKEN || 'alamin_ai_automation_secret_verify_token_2026';
}

function verifyMetaSignature(req) {
  const appSecret = process.env.FACEBOOK_APP_SECRET || process.env.META_APP_SECRET;
  if (!appSecret) return { verified: true, enforced: false };

  const sig = req.headers['x-hub-signature-256'];
  if (!sig || !req.rawBody) {
    return { verified: false, enforced: true, reason: 'Missing X-Hub-Signature-256 header' };
  }

  const expected = 'sha256=' + crypto.createHmac('sha256', appSecret).update(req.rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(sig), 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { verified: false, enforced: true, reason: 'Signature mismatch' };
  }
  return { verified: true, enforced: true };
}

/**
 * GET /api/facebook/webhook
 * Meta Webhook Verification Endpoint
 */
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === getVerifyToken()) {
      console.log('[Facebook Webhook] Verified successfully with Meta!');
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  }
  return res.sendStatus(400);
});

/**
 * POST /api/facebook/webhook
 * Event Receiver: Messenger Messages, Post Comments, Page Interactions
 */
router.post('/webhook', async (req, res) => {
  const sigCheck = verifyMetaSignature(req);
  if (!sigCheck.verified) {
    console.warn('[Facebook Webhook] Signature verification failed:', sigCheck.reason);
    return res.status(401).json({ success: false, message: sigCheck.reason });
  }

  const body = req.body || {};
  const dryRun = req.headers['x-test-dry-run'] === 'true';

  if (body.object === 'page' && Array.isArray(body.entry)) {
    res.status(200).send('EVENT_RECEIVED');

    for (const entry of body.entry) {
      if (Array.isArray(entry.messaging)) {
        for (const webhookEvent of entry.messaging) {
          const senderPsid = webhookEvent.sender ? webhookEvent.sender.id : null;
          if (webhookEvent.message && !webhookEvent.message.is_echo && webhookEvent.message.text) {
            try {
              await handleIncomingMessage(senderPsid, webhookEvent.message.text, dryRun);
            } catch (err) {
              console.error('[Facebook Webhook] Error processing message:', err.message);
            }
          }
        }
      }

      if (Array.isArray(entry.changes)) {
        for (const change of entry.changes) {
          if (change.field === 'feed' && change.value) {
            const item = change.value;
            if (item.item === 'comment' && item.verb === 'add') {
              try {
                await handleIncomingComment(item.comment_id, item.message, item.from?.name, dryRun);
              } catch (err) {
                console.error('[Facebook Webhook] Error replying to comment:', err.message);
              }
            }
          }
        }
      }
    }
  } else {
    res.sendStatus(404);
  }
});

async function handleIncomingMessage(senderPsid, messageText, dryRun = false) {
  if (!senderPsid || !messageText) return;

  const text = String(messageText).toLowerCase();
  const phoneMatch = String(messageText).match(/(?:\+?88)?01[3-9]\d{8}/);
  const extractedPhone = phoneMatch ? phoneMatch[0] : '';

  let reply = '';
  if (text.includes('hi') || text.includes('hello') || text.includes('সালাম') || text.includes('হেলো')) {
    reply = "আসসালামু আলাইকুম! 'আলামিন এআই অটোমেশন' (Alamin AI Automation)-এ আপনাকে স্বাগতম। আমরা বিজনেস অটোমেশন, এআই চ্যাটবট, ফেসবুক পেজ অটোমেশন এবং ই-কমার্স সলিউশন দিয়ে থাকি। আপনাকে কীভাবে সাহায্য করতে পারি?";
  } else if (text.includes('service') || text.includes('সার্ভিস') || text.includes('কাজ') || text.includes('দাম') || text.includes('package')) {
    reply = "আমাদের প্রধান অটোমেশন সেবাসমূহ:\n১. ফেসবুক ও ইনস্টাগ্রাম ফুল অপারেশন এআই বট\n২. হোয়াটসঅ্যাপ ক্লাউড এপিআই অটোমেশন\n৩. ই-কমার্স ফুলস্ট্যাক ওয়েবসাইট ও অটো-অর্ডার নোটিফিকেশন\n৪. কাস্টম বিজনেস এআই এজেন্ট\n\nআপনার প্রয়োজন জানাতে পারেন বা আপনার হোয়াটসঅ্যাপ নম্বরটি এখানে দিন, আমরা যোগাযোগ করব।";
  } else if (text.includes('contact') || text.includes('যোগাযোগ') || text.includes('number') || text.includes('ফোন')) {
    reply = 'আমাদের সাথে সরাসরি যোগাযোগ করতে হোয়াটসঅ্যাপ করুন: +880 1613-295859 অথবা আপনার ফোন নম্বরটি এখানে লিখে দিন।';
  } else {
    reply = "আপনার বার্তার জন্য ধন্যবাদ! 'আলামিন এআই অটোমেশন'-এর পক্ষ থেকে আপনার বার্তাটি গ্রহণ করা হয়েছে। খুব দ্রুত আমাদের টিম আপনার সাথে কথা বলবে।";
  }

  // Capture lead in Agency CRM
  await agencyHub.captureLead(
    {
      name: `FB User (${senderPsid})`,
      phone: extractedPhone,
      channel: 'Facebook Messenger',
      inquiry: messageText
    },
    { dryRun }
  );

  if (!dryRun && facebookEngine.CONFIG.accessToken) {
    await facebookEngine.sendMessengerResponse(senderPsid, reply);
  } else {
    console.log(`[Simulation Mode] Auto-reply formulated for ${senderPsid}`);
  }
}

async function handleIncomingComment(commentId, commentText, commenterName, dryRun = false) {
  if (!commentId) return;

  const reply = `ধন্যবাদ ${commenterName || ''} আপনার মন্তব্যের জন্য! বিস্তারিত জানতে বা আপনার বিজনেসে এআই অটোমেশন যুক্ত করতে আমাদের ইনবক্সে মেসেজ দিন।`;

  await agencyHub.captureLead(
    {
      name: commenterName || 'FB Commenter',
      channel: 'Facebook Post Comment',
      inquiry: commentText || 'Comment interaction'
    },
    { dryRun }
  );

  if (!dryRun && facebookEngine.CONFIG.accessToken) {
    await facebookEngine.replyToComment(commentId, reply);
  } else {
    console.log(`[Simulation Mode] Auto-comment reply formulated for ${commentId}`);
  }
}

/**
 * GET /api/facebook/status
 */
router.get('/status', async (req, res) => {
  const tokenCheck = await facebookEngine.verifyConnection();
  res.json({
    status: tokenCheck.healthy ? 'ACTIVE' : 'TOKEN_EXPIRED_OR_UNCONFIGURED',
    engine: 'Alamin AI Automation Hub',
    pageName: facebookEngine.CONFIG.pageName,
    pageId: facebookEngine.CONFIG.pageId,
    configured: Boolean(facebookEngine.CONFIG.accessToken),
    liveConnection: tokenCheck,
    verifyTokenConfigured: Boolean(getVerifyToken()),
    appSecretConfigured: Boolean(process.env.FACEBOOK_APP_SECRET || process.env.META_APP_SECRET)
  });
});

router.verifyMetaSignature = verifyMetaSignature;
module.exports = router;
