/**
 * Alamin AI Automation - Facebook & Page Full Operations Automation Engine
 * Powered by Antigravity Agents & Facebook Graph API
 */

const https = require('https');
const { loadBackendEnv } = require('./utils/envLoader');

loadBackendEnv();

const CONFIG = {
  pageName: 'Al-Amin AI-Automation.',
  get pageId() {
    return process.env.FACEBOOK_PAGE_ID || '104987321446418';
  },
  get accessToken() {
    return process.env.FACEBOOK_PAGE_ACCESS_TOKEN || '';
  },
  graphApiVersion: 'v21.0',
  graphBaseUrl: 'https://graph.facebook.com/v21.0'
};

function makeGraphRequest(endpoint, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    loadBackendEnv({ override: false });
    const token = CONFIG.accessToken;
    if (!token) {
      return reject(new Error('FACEBOOK_PAGE_ACCESS_TOKEN is not configured in Backend/.env or environment.'));
    }

    const url = new URL(
      endpoint.startsWith('http')
        ? endpoint
        : `${CONFIG.graphBaseUrl}/${endpoint.replace(/^\//, '')}`
    );

    const payload = data ? JSON.stringify(data) : null;
    let settled = false;

    const req = https.request(
      url,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
        }
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          if (settled) return;
          settled = true;
          try {
            const parsed = JSON.parse(body || '{}');
            if (res.statusCode >= 400 || parsed.error) {
              const err = new Error(parsed.error?.message || `HTTP ${res.statusCode}`);
              err.statusCode = res.statusCode;
              err.code = parsed.error?.code;
              err.subcode = parsed.error?.error_subcode;
              reject(err);
            } else {
              resolve(parsed);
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
      req.destroy(new Error('Facebook Graph API request timed out'));
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });

    if (payload) req.write(payload);
    req.end();
  });
}

async function publishPagePost(message, scheduledPublishTime = null) {
  console.log(`[Facebook Bot] Publishing post to ${CONFIG.pageName}...`);
  const endpoint = `${CONFIG.pageId || 'me'}/feed`;
  const payload = { message };
  if (scheduledPublishTime) {
    payload.published = false;
    payload.scheduled_publish_time = scheduledPublishTime;
  }
  return await makeGraphRequest(endpoint, 'POST', payload);
}

async function sendMessengerResponse(recipientPsid, messageText) {
  console.log(`[Facebook Bot] Sending DM to ${recipientPsid}...`);
  const endpoint = `${CONFIG.pageId || 'me'}/messages`;
  const payload = {
    recipient: { id: recipientPsid },
    message: { text: messageText },
    messaging_type: 'RESPONSE'
  };
  return await makeGraphRequest(endpoint, 'POST', payload);
}

async function replyToComment(commentId, replyText) {
  console.log(`[Facebook Bot] Replying to comment ${commentId}...`);
  const endpoint = `${commentId}/comments`;
  return await makeGraphRequest(endpoint, 'POST', { message: replyText });
}

async function getPageGrowthMetrics() {
  const endpoint = `${CONFIG.pageId || 'me'}?fields=id,name,fan_count,followers_count,link`;
  return await makeGraphRequest(endpoint, 'GET');
}

async function verifyConnection() {
  if (!CONFIG.accessToken) {
    return { healthy: false, reason: 'FACEBOOK_PAGE_ACCESS_TOKEN not configured' };
  }
  try {
    const page = await getPageGrowthMetrics();
    return {
      healthy: true,
      pageId: page.id,
      name: page.name,
      fanCount: page.fan_count,
      followersCount: page.followers_count
    };
  } catch (err) {
    return {
      healthy: false,
      code: err.code || null,
      subcode: err.subcode || null,
      reason: err.message
    };
  }
}

module.exports = {
  CONFIG,
  publishPagePost,
  sendMessengerResponse,
  replyToComment,
  getPageGrowthMetrics,
  verifyConnection
};

if (require.main === module) {
  verifyConnection().then((res) => {
    console.log('Facebook Engine Status:', JSON.stringify(res, null, 2));
  });
}
