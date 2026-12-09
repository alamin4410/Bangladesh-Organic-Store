require('../utils/moduleResolver');
const express = require('express');
const router = express.Router();

const { authenticateToken, requireAdmin } = require('../middlewares/authMiddleware');
const orchestrator = require('../alamin_ai_master_orchestrator');
const agencyHub = require('../agency_automation_hub');
const aiResearcher = require('../agents/personal_ai_researcher');
const backupService = require('../services/backup_automation_service');
const errorMonitor = require('../services/error_monitoring_service');

router.get('/status', authenticateToken, requireAdmin, async (req, res) => {
  const health = await orchestrator.runHealthCheck();
  const crm = agencyHub.getAgencyStatus();
  res.json({
    success: true,
    orchestrator: health,
    crm
  });
});

router.get('/research/latest', authenticateToken, requireAdmin, (req, res) => {
  res.json({
    success: true,
    history: aiResearcher.loadHistory()
  });
});

router.post('/research/run', authenticateToken, requireAdmin, async (req, res) => {
  const dryRun = Boolean(req.body?.dryRun);
  const result = await aiResearcher.dispatchDailyBriefing({ dryRun });
  res.json(result);
});

router.post('/backup', authenticateToken, requireAdmin, (req, res) => {
  const result = backupService.createDailyBackup();
  res.json(result);
});

router.get('/uptime', authenticateToken, requireAdmin, async (req, res) => {
  const storefront = await errorMonitor.checkStorefrontHealth({ dryRun: true });
  const backend = await errorMonitor.checkBackendHealth();
  res.json({ success: true, storefront, backend });
});

module.exports = router;
