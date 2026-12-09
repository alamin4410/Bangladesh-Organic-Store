/**
 * Bangladesh Organic Store - Telegram Notification & Order Management Bot
 */

const https = require('https');
const { loadBackendEnv } = require('./utils/envLoader');

loadBackendEnv();

function getTelegramConfig() {
  return {
    token: process.env.TELEGRAM_BOT_TOKEN || '',
    chatId: process.env.TELEGRAM_CHAT_ID || ''
  };
}

/**
 * Send a notification message to Telegram admin/channel
 */
function sendTelegramNotification(message, chatIdOverride = null) {
  const cfg = getTelegramConfig();
  const chatId = chatIdOverride || cfg.chatId;

  if (!cfg.token || !chatId) {
    return Promise.resolve({
      success: false,
      configured: false,
      reason: !cfg.token ? 'TELEGRAM_BOT_TOKEN not configured' : 'TELEGRAM_CHAT_ID not configured'
    });
  }

  const payload = JSON.stringify({
    chat_id: chatId,
    text: message,
    parse_mode: 'Markdown'
  });

  const options = {
    hostname: 'api.telegram.org',
    port: 443,
    path: `/bot${cfg.token}/sendMessage`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload)
    }
  };

  return new Promise((resolve, reject) => {
    let settled = false;
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        if (settled) return;
        settled = true;
        try {
          const json = JSON.parse(data || '{}');
          if (res.statusCode >= 400 || json.ok === false) {
            resolve({ success: false, statusCode: res.statusCode, error: json.description || data });
          } else {
            resolve({ success: true, result: json.result });
          }
        } catch (e) {
          resolve({ success: false, raw: data });
        }
      });
    });

    req.setTimeout(8000, () => {
      if (settled) return;
      settled = true;
      req.destroy(new Error('Telegram API timeout'));
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      console.error('[Telegram Bot Error]', err.message);
      reject(err);
    });

    req.write(payload);
    req.end();
  });
}

async function verifyConnection() {
  const cfg = getTelegramConfig();
  if (!cfg.token) {
    return { healthy: false, configured: false, reason: 'TELEGRAM_BOT_TOKEN not configured' };
  }
  return new Promise((resolve) => {
    const req = https.get(`https://api.telegram.org/bot${cfg.token}/getMe`, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          const json = JSON.parse(data || '{}');
          resolve({
            healthy: Boolean(json.ok),
            configured: true,
            botUsername: json.result?.username || null,
            hasChatId: Boolean(cfg.chatId)
          });
        } catch {
          resolve({ healthy: false, configured: true, reason: 'Invalid JSON response' });
        }
      });
    });
    req.setTimeout(5000, () => {
      req.destroy();
      resolve({ healthy: false, configured: true, reason: 'TIMEOUT' });
    });
    req.on('error', (err) => resolve({ healthy: false, configured: true, reason: err.message }));
  });
}

function formatOrderNotification(order) {
  const itemsDesc = Array.isArray(order.items)
    ? order.items.map((it) => `${it.qty}x ${it.title}`).join(', ')
    : (order.itemsDescription || 'অর্গানিক পণ্য');
  return `🛍️ *নতুন অর্ডার রিসিভড - বাংলাদেশ অর্গানিক স্টোর*\n\n` +
    `🆔 *অর্ডার আইডি:* #${order.orderId || order.id || 'ORD-' + Date.now().toString().slice(-6)}\n` +
    `👤 *ক্রেতার নাম:* ${order.customer?.name || order.customerName || 'N/A'}\n` +
    `📞 *মোবাইল:* ${order.customer?.phone || order.phone || 'N/A'}\n` +
    `📍 *ঠিকানা:* ${order.customer?.address || order.address || 'N/A'}\n` +
    `💰 *সর্বমোট বিল:* ৳${Number(order.totalPayable || order.total || 0).toLocaleString('en-US')}\n` +
    `💳 *পেমেন্ট মেথড:* ${String(order.paymentMethod || '').toUpperCase() === 'ONLINE' ? 'অনলাইন পেমেন্ট (SSLCommerz)' : 'ক্যাশ অন ডেলিভারি (COD)'}\n` +
    `📦 *পণ্য তালিকা:* ${itemsDesc}\n\n` +
    `⚡ *অ্যাকশন:* কাস্টমারকে কল করে অর্ডার কনফার্ম করুন।`;
}

module.exports = {
  sendTelegramNotification,
  formatOrderNotification,
  verifyConnection
};

if (require.main === module) {
  verifyConnection().then((r) => console.log('Telegram Bot Status:', r));
}
