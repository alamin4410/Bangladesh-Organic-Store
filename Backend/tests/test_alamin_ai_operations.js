/**
 * Complete Full-Stack & Automation Engineering Verification Suite (Dry-Run Safe)
 * Uses temporary CRM & backup directories so real production files are never polluted
 * and never dispatches unsolicited live WhatsApp/Facebook messages during tests.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alamin-ai-test-'));
process.env.CRM_DB_PATH = path.join(tmpDir, 'crm_test.json');
process.env.SKIP_EXTERNAL_NOTIFICATIONS = 'true';

const orchestrator = require('../alamin_ai_master_orchestrator');
const contentScheduler = require('../services/facebook_content_scheduler');
const facebookEngine = require('../facebook_automation_engine');
const { AgencyAutomationHub } = require('../agency_automation_hub');
const healthMonitor = require('../services/error_monitoring_service');
const { BackupAutomationService } = require('../services/backup_automation_service');
const emailService = require('../services/email_automation_service');
const aiResearcher = require('../agents/personal_ai_researcher');

async function runCompleteFullstackVerification() {
  console.log('===============================================================');
  console.log('  FULL-STACK WEB DEV & AUTOMATION ENGINEERING TEST SUITE');
  console.log('===============================================================');
  let passed = 0;
  let total = 0;

  async function test(name, fn) {
    total++;
    try {
      await fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (e) {
      console.error(`  [FAIL] ${name}:`, e.message);
    }
  }

  try {
    // 1. Orchestrator
    await test('Orchestrator loads correct channels and status', () => {
      assert.strictEqual(orchestrator.status, 'ONLINE');
    });

    // 2. Content Scheduler
    await test('Content Scheduler generates Page content', () => {
      const post = contentScheduler.generateNextScheduledPost('PAGE');
      assert(post.content.includes('#AlaminAIAutomation'));
    });

    // 3. Facebook Graph API Engine (no hardcoded expired token)
    await test('Facebook Engine has correct page ID and no hardcoded expired token', () => {
      assert.strictEqual(facebookEngine.CONFIG.pageId, '104987321446418');
      const src = fs.readFileSync(path.join(__dirname, '../facebook_automation_engine.js'), 'utf8');
      assert(!src.includes('EAAQJp56jZBjk'), 'Hardcoded expired token must not exist');
    });

    // 4. CRM & Lead Capture Pipeline (Isolated temp CRM DB, dry-run)
    const isolatedHub = new AgencyAutomationHub(process.env.CRM_DB_PATH);
    const lead = await isolatedHub.captureLead(
      {
        name: 'সুমন হোসেন',
        phone: '01812345678',
        channel: 'Website Form',
        inquiry: 'Full-Stack E-commerce Automation'
      },
      { dryRun: true }
    );
    await test('Agency CRM captures lead cleanly in dry-run', () => {
      assert(lead.id.startsWith('LEAD-'));
    });

    // 5. Email & Proposal Automation
    const proposal = await emailService.sendClientProposal('sumon@example.com', 'সুমন হোসেন', 'WhatsApp Cloud Bot', '25000');
    await test('Email Automation drafts complete proposal', () => {
      assert.strictEqual(proposal.success, true);
      assert(proposal.email.html.includes('Alamin AI Automation'));
    });

    // 6. Uptime Monitoring (live ping dry-run)
    const health = await healthMonitor.checkStorefrontHealth({ dryRun: true });
    await test('Health Monitor pings live storefront cleanly', () => {
      assert.strictEqual(typeof health.healthy, 'boolean');
      assert.strictEqual(health.statusCode, 200);
    });

    // 7. Automated Database Backup + Retention Pruning (Isolated temp dir)
    const tmpBackupDir = path.join(tmpDir, 'backups');
    const tmpCrm = path.join(tmpDir, 'crm_src.json');
    const tmpStore = path.join(tmpDir, 'store_src.json');
    fs.writeFileSync(tmpCrm, '{"leads":[]}', 'utf8');
    fs.writeFileSync(tmpStore, '{"orders":[]}', 'utf8');
    const isolatedBackup = new BackupAutomationService({
      backupDir: tmpBackupDir,
      sourceCrmPath: tmpCrm,
      sourceStoreDbPath: tmpStore,
      maxRetentionPerPrefix: 2
    });
    const backup = isolatedBackup.createDailyBackup();
    await test('Backup Service backs up both CRM and Store DB', () => {
      assert.strictEqual(backup.success, true);
      assert.strictEqual(backup.backupFiles.length, 2);
    });

    // 8. Personal AI Researcher (Dry-Run Live Research)
    const research = await aiResearcher.dispatchDailyBriefing({ dryRun: true });
    await test('AI Research Agent produces live Bengali digest in dry-run', () => {
      assert.strictEqual(research.success, true);
      assert(research.topicsCount >= 1);
      assert(research.digest.includes('Alamin Personal AI Agent'));
    });

    // 9. Master Orchestrator Live Health Check
    const masterCheck = await orchestrator.runHealthCheck();
    await test('Master Orchestrator verifies real WhatsApp + Storefront + DB state', () => {
      assert.strictEqual(masterCheck.checks.database.healthy, true);
      assert.strictEqual(masterCheck.checks.whatsapp.healthy, true);
      assert.strictEqual(masterCheck.checks.storefront.healthy, true);
    });

    // 10. WhatsApp Service Sales Notifications Guard & Forbidden Templates
    const whatsappService = require('../services/whatsapp_service');
    await test('whatsapp_service.sendOrderAlert returns disabled when ENABLE_WHATSAPP_SALES_NOTIFICATIONS=false and skipped when true', async () => {
      process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS = 'false';
      const orderResDisabled = await whatsappService.sendOrderAlert('8801711223344', { orderId: 'ORD-TEST-123' });
      assert.strictEqual(orderResDisabled.disabled, true);

      process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS = 'true';
      const orderResDisallowed = await whatsappService.sendOrderAlert('8801711223344', { orderId: 'ORD-TEST-123' });
      assert.strictEqual(orderResDisallowed.skipped, true);
      assert(orderResDisallowed.reason.includes('permanently disallowed'));
      process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS = 'false';
    });

    await test('whatsapp_service forbids hello_world and jaspers_market_order_confirmation_v1 fallback & template calls', async () => {
      await assert.rejects(
        () => whatsappService.sendTextWithTemplateFallback('8801711223344', 'Test Msg', 'hello_world'),
        /permanently disallowed/
      );
      await assert.rejects(
        () => whatsappService.sendTextWithTemplateFallback('8801711223344', 'Test Msg', 'jaspers_market_order_confirmation_v1'),
        /permanently disallowed/
      );
      await assert.rejects(
        () => whatsappService.sendTemplateMessage('8801711223344', 'hello_world'),
        /permanently disallowed/
      );
      await assert.rejects(
        () => whatsappService.sendTemplateMessage('8801711223344', 'jaspers_market_order_confirmation_v1'),
        /permanently disallowed/
      );
    });

    // 11. OrderRoutes Disables WhatsApp Sales/Order Notifications
    const orderRoutes = require('../routes/orderRoutes');
    await test('orderRoutes disables WhatsApp notifications when ENABLE_WHATSAPP_SALES_NOTIFICATIONS=false (both live & dryRun)', async () => {
      process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS = 'false';
      const prevSkip = process.env.SKIP_EXTERNAL_NOTIFICATIONS;
      delete process.env.SKIP_EXTERNAL_NOTIFICATIONS;
      try {
        // Test live mode
        const liveAutomations = await orderRoutes.dispatchPostOrderAutomations(
          {
            orderId: 'ORD-TEST-99',
            customer: { name: 'রহিম', phone: '01711000000', address: 'ঢাকা' },
            items: [{ title: 'মধু', qty: 1 }],
            paymentMethod: 'COD',
            totalPayable: 1000
          },
          '<html></html>',
          [],
          false
        );
        assert.strictEqual(liveAutomations.whatsappOwner, 'disabled');
        assert.strictEqual(liveAutomations.whatsappCustomer, 'disabled');

        // Test dryRun mode
        const dryAutomations = await orderRoutes.dispatchPostOrderAutomations(
          {
            orderId: 'ORD-TEST-99',
            customer: { name: 'রহিম', phone: '01711000000', address: 'ঢাকা' },
            items: [{ title: 'মধু', qty: 1 }],
            paymentMethod: 'COD',
            totalPayable: 1000
          },
          '<html></html>',
          [],
          true
        );
        assert.strictEqual(dryAutomations.whatsappOwner, 'disabled');
        assert.strictEqual(dryAutomations.whatsappCustomer, 'disabled');
      } finally {
        process.env.SKIP_EXTERNAL_NOTIFICATIONS = prevSkip;
      }
    });

    // 12. Agency CRM WhatsApp Lead Notification Disabling
    await test('agency_automation_hub disables WhatsApp owner notification when sales notifications disabled', async () => {
      process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS = 'false';
      const hub = new AgencyAutomationHub(process.env.CRM_DB_PATH);
      const ownerRes = await hub.notifyBusinessOwner({ name: 'Client Test', phone: '01700000000' });
      assert.strictEqual(ownerRes.disabled, true);
      const followupRes = await hub.dispatchClientFollowup({ phone: '01700000000' });
      assert.strictEqual(followupRes.disabled, true);
    });

    // 13. Personal AI Researcher Purged of Commercial/E-Commerce Content
    await test('Personal AI Researcher slots focus strictly on Frontier AI, Reasoning, Agents, Code & Architectures', () => {
      const currentSlot = aiResearcher.getSlotInfo();
      assert(!/ecommerce|e-commerce|sales|shop|commercial/i.test(currentSlot.theme));
      assert(!/ecommerce|e-commerce|sales|shop|commercial/i.test(currentSlot.hnQuery));

      // Test takeaway derivation has no commercial/e-commerce language
      const agentTakeaway = aiResearcher.deriveBanglaTakeaway({ title: 'Multi-agent planning', summary: 'autonomous tool orchestration' });
      assert(!/ই-কমার্স|অর্ডার|কাস্টমার সাপোর্ট/i.test(agentTakeaway));

      const archTakeaway = aiResearcher.deriveBanglaTakeaway({ title: 'Sparse Attention MoE', summary: 'transformer architecture' });
      assert(!/ব্যবসায়িক ডেটা/i.test(archTakeaway));
    });

    // 14. WhatsApp Webhook Status Callbacks & 131047 24h Window Handling
    const whatsappWebhookRouter = require('../routes/whatsappWebhookRoutes');
    await test('whatsappWebhookRoutes handles status callback and flags 131047 24h window errors', () => {
      const statusCallback = {
        id: 'wamid.HBgLODgwMTYxMzI5NTg1O...',
        status: 'failed',
        timestamp: '1732688000',
        recipient_id: '8801613295859',
        errors: [
          {
            code: 131047,
            title: 'Re-engagement message',
            message: 'Message failed to send because more than 24 hours have passed since the customer last replied to this number.'
          }
        ]
      };

      const result = whatsappWebhookRouter.handleWhatsAppStatusUpdate(statusCallback);
      assert.strictEqual(result.id, statusCallback.id);
      assert.strictEqual(result.status, 'failed');
      assert.strictEqual(result.isWindowError, true);
      assert.strictEqual(result.errors[0].code, 131047);

      // Also check standard delivered status
      const deliveredCallback = {
        id: 'wamid.HBgLODgwMTYxMzI5NTg1O...',
        status: 'delivered',
        timestamp: '1732688005',
        recipient_id: '8801613295859'
      };
      const deliveredResult = whatsappWebhookRouter.handleWhatsAppStatusUpdate(deliveredCallback);
      assert.strictEqual(deliveredResult.status, 'delivered');
      assert.strictEqual(deliveredResult.isWindowError, false);

      const recentEvents = whatsappWebhookRouter.getRecentStatusEvents();
      assert(recentEvents.length >= 2);
      assert.strictEqual(recentEvents[0].id, deliveredCallback.id);
      assert.strictEqual(recentEvents[1].id, statusCallback.id);
    });

    console.log(`\n===============================================================`);
    console.log(`  Verification Result: ${passed}/${total} Core Automations Passed`);
    console.log(`===============================================================\n`);

    if (passed !== total) {
      process.exitCode = 1;
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runCompleteFullstackVerification();
