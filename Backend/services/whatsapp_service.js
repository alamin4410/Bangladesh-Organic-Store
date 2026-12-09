/**
 * WhatsApp Cloud API Service for E-Commerce Store & Alamin AI Automation
 * Connected with Meta Cloud API Phone Number ID: 1440353939170003
 */

const https = require('https');
const { loadBackendEnv } = require('../utils/envLoader');

loadBackendEnv();

const CONFIG = {
  get phoneNumberId() {
    return process.env.WHATSAPP_PHONE_NUMBER_ID || '1440353939170003';
  },
  get wabaId() {
    return process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '1132387596202884';
  },
  get token() {
    return process.env.WHATSAPP_ACCESS_TOKEN || '';
  },
  graphVersion: 'v21.0',
  graphBaseUrl: 'https://graph.facebook.com/v21.0'
};

function cleanPhone(phone) {
  if (!phone) return '';
  let cleaned = String(phone).replace(/[^\d]/g, '');
  if (cleaned.startsWith('00')) {
    cleaned = cleaned.slice(2);
  }
  if (cleaned.startsWith('01') && cleaned.length === 11) {
    cleaned = '88' + cleaned;
  } else if (cleaned.startsWith('1') && cleaned.length === 10) {
    cleaned = '880' + cleaned;
  }
  return cleaned;
}

/**
 * Send WhatsApp Template Message (e.g., alamin_ai_research_digest_v1)
 * Note: Never sends forbidden templates 'hello_world' or 'jaspers_market_order_confirmation_v1'.
 */
async function sendTemplateMessage(toPhone, templateName, languageCode = 'en_US', components = []) {
  if (!templateName) throw new Error('Template name is required.');
  const forbiddenTemplates = ['hello_world', 'jaspers_market_order_confirmation_v1'];
  if (forbiddenTemplates.includes(templateName)) {
    throw new Error(`Template '${templateName}' is permanently disallowed.`);
  }

  const recipient = cleanPhone(toPhone);
  if (!recipient) throw new Error('Recipient phone number is required.');

  const payload = {
    messaging_product: 'whatsapp',
    to: recipient,
    type: 'template',
    template: {
      name: templateName,
      language: { code: languageCode }
    }
  };

  if (components && components.length > 0) {
    payload.template.components = components;
  }

  return makeApiCall(`${CONFIG.phoneNumberId}/messages`, 'POST', payload);
}

/**
 * Send WhatsApp Text Message (within 24h customer service window)
 */
async function sendTextMessage(toPhone, text) {
  const recipient = cleanPhone(toPhone);
  if (!recipient) throw new Error('Recipient phone number is required.');

  const payload = {
    messaging_product: 'whatsapp',
    to: recipient,
    type: 'text',
    text: { body: String(text || '').slice(0, 4096) }
  };
  return makeApiCall(`${CONFIG.phoneNumberId}/messages`, 'POST', payload);
}

/**
 * Send WhatsApp Text Message with automatic Meta 24h-window template fallback
 * Note: Never sends forbidden templates 'hello_world' or 'jaspers_market_order_confirmation_v1'.
 */
async function sendTextWithTemplateFallback(toPhone, text, fallbackTemplate = null) {
  const forbiddenTemplates = ['hello_world', 'jaspers_market_order_confirmation_v1'];
  if (fallbackTemplate && forbiddenTemplates.includes(fallbackTemplate)) {
    throw new Error(`Fallback template '${fallbackTemplate}' is permanently disallowed.`);
  }

  try {
    const res = await sendTextMessage(toPhone, text);
    return { success: true, mode: 'text', response: res };
  } catch (err) {
    const msg = String(err.message || '');
    const isWindowError =
      err.code === 131047 ||
      /24\s*hour|re-?engagement|outside.*window/i.test(msg);

    const safeFallback = fallbackTemplate && !forbiddenTemplates.includes(fallbackTemplate)
      ? fallbackTemplate
      : null;

    if ((isWindowError || err.code === 131026) && safeFallback) {
      try {
        const fallbackRes = await sendTemplateMessage(toPhone, safeFallback, 'en_US');
        return {
          success: true,
          mode: 'template_fallback',
          template: safeFallback,
          originalError: msg,
          response: fallbackRes
        };
      } catch (tmplErr) {
        throw tmplErr;
      }
    }
    throw err;
  }
}

/**
 * Send E-commerce Order Confirmation
 * Strictly guarded against sending commercial templates like jaspers_market_order_confirmation_v1 or hello_world.
 */
async function sendOrderAlert(toPhone, orderDetails) {
  loadBackendEnv({ override: false });
  if (process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS !== 'true') {
    return {
      success: false,
      disabled: true,
      reason: 'WhatsApp sales/order notifications are disabled (ENABLE_WHATSAPP_SALES_NOTIFICATIONS=false)'
    };
  }

  // Never send jaspers_market_order_confirmation_v1 or hello_world
  return {
    success: false,
    skipped: true,
    reason: 'Commercial order alert templates (jaspers_market_order_confirmation_v1 / hello_world) are permanently disallowed.'
  };
}

/**
 * Read-only Token & Phone Number Health Verification
 */
async function verifyConnection() {
  if (!CONFIG.token) {
    return { healthy: false, reason: 'WHATSAPP_ACCESS_TOKEN missing' };
  }
  try {
    const data = await makeApiCall(
      `${CONFIG.phoneNumberId}?fields=id,display_phone_number,verified_name,quality_rating`,
      'GET'
    );
    return {
      healthy: true,
      phoneNumberId: data.id,
      displayPhoneNumber: data.display_phone_number,
      verifiedName: data.verified_name,
      qualityRating: data.quality_rating
    };
  } catch (err) {
    return {
      healthy: false,
      code: err.code || null,
      reason: err.message
    };
  }
}

function makeApiCall(endpoint, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    loadBackendEnv({ override: false });
    const token = CONFIG.token;
    if (!token) {
      return reject(new Error('WHATSAPP_ACCESS_TOKEN is missing.'));
    }

    const postData = data ? JSON.stringify(data) : null;
    const url = new URL(`${CONFIG.graphBaseUrl}/${endpoint.replace(/^\//, '')}`);
    let settled = false;

    const req = https.request(
      url,
      {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {})
        }
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          if (settled) return;
          settled = true;
          try {
            const json = JSON.parse(body || '{}');
            if (res.statusCode >= 400 || json.error) {
              const err = new Error(json.error?.message || `HTTP ${res.statusCode}`);
              err.statusCode = res.statusCode;
              err.code = json.error?.code;
              err.subcode = json.error?.error_subcode;
              reject(err);
            } else {
              resolve(json);
            }
          } catch (e) {
            reject(e);
          }
        });
      }
    );

    req.setTimeout(10000, () => {
      if (settled) return;
      settled = true;
      req.destroy(new Error('WhatsApp API request timed out'));
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });

    if (postData) req.write(postData);
    req.end();
  });
}

module.exports = {
  CONFIG,
  loadBackendEnv,
  cleanPhone,
  sendTemplateMessage,
  sendTextMessage,
  sendTextWithTemplateFallback,
  sendOrderAlert,
  verifyConnection
};
