/**
 * System Health & Uptime Monitoring Service
 * Monitors Cloudflare storefront & local backend health, sends WhatsApp alerts on failures/recoveries
 * with response stream draining, timeout race protection, and cooldown deduplication.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const { loadBackendEnv } = require('../utils/envLoader');
const whatsappService = require('./whatsapp_service');

loadBackendEnv();

class ErrorMonitoringService {
  constructor() {
    this.targetUrl = process.env.STOREFRONT_URL || 'https://bangladesh.organic-store.workers.dev';
    this.backendHealthUrl = process.env.BACKEND_HEALTH_URL || `http://127.0.0.1:${process.env.PORT || 5000}/api/health`;
    this.alertPhone = process.env.OWNER_WHATSAPP || '8801613295859';
    this.statePath = path.join(__dirname, '..', 'logs', 'uptime_state.json');
    this.alertCooldownMs = 30 * 60 * 1000; // Avoid spamming every 5m while site stays down
  }

  loadState() {
    try {
      if (fs.existsSync(this.statePath)) {
        return JSON.parse(fs.readFileSync(this.statePath, 'utf8'));
      }
    } catch {}
    return { lastHealthy: true, lastAlertAt: 0, consecutiveFailures: 0 };
  }

  saveState(state) {
    try {
      const dir = path.dirname(this.statePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.statePath, JSON.stringify(state, null, 2), 'utf8');
    } catch {}
  }

  pingUrl(urlStr, timeoutMs = 8000) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      const parsed = new URL(urlStr);
      const transport = parsed.protocol === 'https:' ? https : http;
      const start = Date.now();

      const req = transport.get(urlStr, (res) => {
        res.resume(); // Drain response body to free socket immediately
        const latencyMs = Date.now() - start;
        const healthy = res.statusCode >= 200 && res.statusCode < 400;
        finish({
          url: urlStr,
          statusCode: res.statusCode,
          healthy,
          latencyMs,
          error: healthy ? null : `HTTP_${res.statusCode}`,
          timestamp: new Date().toISOString()
        });
      });

      req.setTimeout(timeoutMs, () => {
        req.destroy();
        finish({
          url: urlStr,
          statusCode: null,
          healthy: false,
          latencyMs: Date.now() - start,
          error: 'TIMEOUT',
          timestamp: new Date().toISOString()
        });
      });

      req.on('error', (err) => {
        finish({
          url: urlStr,
          statusCode: null,
          healthy: false,
          latencyMs: Date.now() - start,
          error: err.message,
          timestamp: new Date().toISOString()
        });
      });
    });
  }

  async checkStorefrontHealth({ dryRun = false } = {}) {
    console.log(`[Health Monitor] Pinging ${this.targetUrl}...`);
    const result = await this.pingUrl(this.targetUrl, 8000);
    console.log(`[Health Monitor] Status code: ${result.statusCode || 'ERR'} (Healthy: ${result.healthy}, ${result.latencyMs}ms)`);

    const prevState = this.loadState();
    const now = Date.now();

    if (!result.healthy) {
      const shouldAlert =
        prevState.lastHealthy === true ||
        now - (prevState.lastAlertAt || 0) >= this.alertCooldownMs;

      if (shouldAlert && !dryRun) {
        await this.dispatchFailureAlert(result.error || `HTTP ${result.statusCode}`);
        prevState.lastAlertAt = now;
      }
      prevState.lastHealthy = false;
      prevState.consecutiveFailures = (prevState.consecutiveFailures || 0) + 1;
      prevState.lastError = result.error;
      this.saveState(prevState);
    } else {
      if (prevState.lastHealthy === false && !dryRun) {
        await this.dispatchRecoveryAlert(result.latencyMs);
      }
      this.saveState({
        lastHealthy: true,
        lastAlertAt: prevState.lastAlertAt || 0,
        consecutiveFailures: 0,
        lastCheckAt: result.timestamp
      });
    }

    return result;
  }

  async checkBackendHealth() {
    return this.pingUrl(this.backendHealthUrl, 3000);
  }

  async dispatchFailureAlert(errorMessage) {
    const alertBody = `🚨 *সার্ভার ডাউন অ্যালার্ট!*\n\n🌐 সাইট: ${this.targetUrl}\n⚠️ সমস্যা: ${errorMessage}\n⏱️ সময়: ${new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Dhaka' })}\n\nঅবিলম্বে চেক করুন!`;
    console.log(`[Health Monitor] Dispatching critical alert to ${this.alertPhone}...`);
    try {
      if (whatsappService.CONFIG.token) {
        return await whatsappService.sendTextWithTemplateFallback(this.alertPhone, alertBody);
      }
    } catch (err) {
      console.warn(`[Health Monitor] WhatsApp alert failed:`, err.message);
    }
    return { success: false };
  }

  async dispatchRecoveryAlert(latencyMs) {
    const msg = `✅ *সার্ভার রিকভারি নোটিফিকেশন*\n\n🌐 সাইট: ${this.targetUrl}\n⚡ রেসপন্স টাইম: ${latencyMs}ms\nসিস্টেম এখন আবার সম্পূর্ণ সচল!`;
    try {
      if (whatsappService.CONFIG.token) {
        return await whatsappService.sendTextWithTemplateFallback(this.alertPhone, msg);
      }
    } catch {}
    return { success: false };
  }

  startMonitorLoop(intervalMs = 5 * 60 * 1000) {
    console.log(`[Health Monitor] Starting uptime loop (every ${Math.round(intervalMs / 1000)}s)...`);
    this.checkStorefrontHealth();
    return setInterval(() => this.checkStorefrontHealth(), intervalMs);
  }
}

const monitorInstance = new ErrorMonitoringService();
monitorInstance.ErrorMonitoringService = ErrorMonitoringService;
module.exports = monitorInstance;

if (require.main === module) {
  const dryRun = process.argv.includes('--dry-run');
  const watch = process.argv.includes('--watch');
  if (watch) {
    monitorInstance.startMonitorLoop();
  } else {
    monitorInstance.checkStorefrontHealth({ dryRun }).then((res) => {
      console.log(JSON.stringify(res, null, 2));
      if (!res.healthy && process.argv.includes('--strict')) process.exit(1);
    });
  }
}
