/**
 * Alamin AI Automation - Master Operations Orchestrator
 * Performs REAL live health checks across WhatsApp Cloud API, Facebook Graph API,
 * Live Storefront, Local Express Backend, Persistent Database, Telegram & Scheduled Tasks.
 */

const { execSync } = require('child_process');
const { loadBackendEnv } = require('./utils/envLoader');
loadBackendEnv();

const facebookEngine = require('./facebook_automation_engine');
const contentScheduler = require('./services/facebook_content_scheduler');
const telegramBot = require('./telegram_bot_service');
const whatsappService = require('./services/whatsapp_service');
const errorMonitor = require('./services/error_monitoring_service');
const dbPersistence = require('./db_persistence');

class MasterOperationsOrchestrator {
  constructor() {
    this.name = 'Alamin AI Automation Hub';
    this.status = 'ONLINE';
    this.channels = {
      page: 'Al-Amin AI-Automation.',
      profile: 'আলামিন (Alamin)',
      store: 'Organic Store Bangladesh (https://bangladesh.organic-store.workers.dev)'
    };
  }

  checkScheduledTasksStatus() {
    if (process.platform !== 'win32') return { supported: false, tasks: [] };
    try {
      const out = execSync(
        'powershell -NoProfile -Command "Get-ScheduledTask | Where-Object { $_.TaskName -like \'AlaminAI_*\' } | Select-Object TaskName,State | ConvertTo-Json -Compress"',
        { stdio: 'pipe', timeout: 5000 }
      ).toString().trim();
      if (!out) return { supported: true, registeredCount: 0, tasks: [] };
      const parsed = JSON.parse(out);
      const tasks = Array.isArray(parsed) ? parsed : [parsed];
      return { supported: true, registeredCount: tasks.length, tasks };
    } catch {
      return { supported: true, registeredCount: 0, tasks: [] };
    }
  }

  async runHealthCheck() {
    loadBackendEnv({ override: false });
    console.log(`\n===============================================================`);
    console.log(`  ${this.name} - Live Operations Health Check`);
    console.log(`===============================================================`);

    const [waCheck, fbCheck, storefrontCheck, backendCheck, tgCheck] = await Promise.all([
      whatsappService.verifyConnection(),
      facebookEngine.verifyConnection(),
      errorMonitor.pingUrl(errorMonitor.targetUrl, 6000),
      errorMonitor.checkBackendHealth(),
      telegramBot.verifyConnection()
    ]);

    const productsCount = dbPersistence.getProducts().length;
    const ordersCount = dbPersistence.getAllOrders().length;
    const dbHealthy = productsCount > 0;
    const scheduler = this.checkScheduledTasksStatus();

    const issues = [];
    if (!waCheck.healthy) issues.push(`WhatsApp API: ${waCheck.reason}`);
    if (!fbCheck.healthy) issues.push(`Facebook Page API: ${fbCheck.reason}`);
    if (!storefrontCheck.healthy) issues.push(`Storefront (${errorMonitor.targetUrl}): ${storefrontCheck.error}`);
    if (!backendCheck.healthy) issues.push(`Local Express Backend (${errorMonitor.backendHealthUrl}): ${backendCheck.error}`);
    if (!dbHealthy) issues.push('Database catalog empty or unreadable');
    if (scheduler.supported && scheduler.registeredCount === 0) {
      issues.push('Windows Task Scheduler: No AlaminAI_* permanent tasks registered');
    }

    const coreHealthy = waCheck.healthy && storefrontCheck.healthy && dbHealthy;
    const allHealthy = coreHealthy && fbCheck.healthy && backendCheck.healthy;

    console.log(`[WhatsApp Cloud API]: ${waCheck.healthy ? 'OK (' + waCheck.displayPhoneNumber + ')' : 'ERROR - ' + waCheck.reason}`);
    console.log(`[Facebook Page API]:  ${fbCheck.healthy ? 'OK (' + fbCheck.name + ')' : 'ERROR - ' + fbCheck.reason}`);
    console.log(`[Live Storefront]:   ${storefrontCheck.healthy ? 'OK (' + storefrontCheck.statusCode + ', ' + storefrontCheck.latencyMs + 'ms)' : 'DOWN - ' + storefrontCheck.error}`);
    console.log(`[Local Backend API]: ${backendCheck.healthy ? 'OK (' + backendCheck.statusCode + ')' : 'OFFLINE - ' + backendCheck.error}`);
    console.log(`[Database Catalog]:  ${dbHealthy ? 'OK (' + productsCount + ' products, ' + ordersCount + ' orders)' : 'ERROR'}`);
    console.log(`[Telegram Bot]:      ${tgCheck.healthy ? 'OK (@' + tgCheck.botUsername + ')' : 'NOT CONFIGURED (' + tgCheck.reason + ')'}`);
    console.log(`[OS Scheduled Tasks]: ${scheduler.registeredCount} active task(s)`);
    console.log(`---------------------------------------------------------------`);

    const pagePostPreview = contentScheduler.generateNextScheduledPost('PAGE');
    const profilePostPreview = contentScheduler.generateNextScheduledPost('PROFILE');

    return {
      healthy: allHealthy,
      coreHealthy,
      degraded: coreHealthy && !allHealthy,
      issues,
      checks: {
        whatsapp: waCheck,
        facebook: fbCheck,
        storefront: storefrontCheck,
        backend: backendCheck,
        database: { healthy: dbHealthy, productsCount, ordersCount },
        telegram: tgCheck,
        scheduler
      },
      channels: this.channels,
      pagePostPreview,
      profilePostPreview
    };
  }

  async executeCycle(actionType = 'DAILY_POST') {
    if (actionType === 'DAILY_POST') {
      return await contentScheduler.triggerAutoPost('PAGE');
    } else if (actionType === 'PROFILE_INSIGHT') {
      return await contentScheduler.triggerAutoPost('PROFILE');
    }
  }
}

const orchestrator = new MasterOperationsOrchestrator();
module.exports = orchestrator;

if (require.main === module) {
  orchestrator.runHealthCheck().then((report) => {
    if (process.argv.includes('--json')) {
      console.log(JSON.stringify(report, null, 2));
    }
  });
}
