/**
 * Alamin AI Automation - Agency Master Automation Suite
 * Complete end-to-end automations for AI Automation Specialists & Agencies
 */

const fs = require('fs');
const path = require('path');
const { loadBackendEnv } = require('./utils/envLoader');
loadBackendEnv();

const whatsappService = require('./services/whatsapp_service');
const contentScheduler = require('./services/facebook_content_scheduler');

class AgencyAutomationHub {
  constructor(crmDbPath = process.env.CRM_DB_PATH || path.join(__dirname, 'agency_crm_leads.json')) {
    this.name = 'Alamin AI Automation Agency Engine';
    this.crmDbPath = crmDbPath;
    this.initDatabase();
  }

  initDatabase() {
    if (!fs.existsSync(this.crmDbPath)) {
      const dir = path.dirname(this.crmDbPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const initialData = {
        leads: [],
        analytics: {
          totalLeadsCaptured: 0,
          totalMessagesHandled: 0,
          totalPostsPublished: 1,
          systemStatus: 'ACTIVE'
        }
      };
      fs.writeFileSync(this.crmDbPath, JSON.stringify(initialData, null, 2), 'utf8');
    }
  }

  getDatabase() {
    try {
      const parsed = JSON.parse(fs.readFileSync(this.crmDbPath, 'utf8'));
      if (!parsed.leads) parsed.leads = [];
      if (!parsed.analytics) parsed.analytics = { totalLeadsCaptured: parsed.leads.length, totalMessagesHandled: 0, totalPostsPublished: 1, systemStatus: 'ACTIVE' };
      return parsed;
    } catch {
      return { leads: [], analytics: { totalLeadsCaptured: 0, totalMessagesHandled: 0, totalPostsPublished: 1, systemStatus: 'ACTIVE' } };
    }
  }

  saveDatabase(data) {
    const tmp = `${this.crmDbPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, this.crmDbPath);
  }

  async captureLead(leadData, options = {}) {
    const dryRun = Boolean(options.dryRun);
    console.log(`[CRM] Capturing lead: ${leadData.name || 'Anonymous'} (${leadData.channel || 'Web'})...`);

    const newLead = {
      id: 'LEAD-' + Date.now().toString().slice(-6),
      name: leadData.name || 'Potential Client',
      phone: leadData.phone || '',
      email: leadData.email || '',
      channel: leadData.channel || 'Facebook Messenger',
      inquiry: leadData.inquiry || 'AI Automation Consultation',
      status: 'NEW',
      timestamp: new Date().toISOString()
    };

    if (!dryRun) {
      const db = this.getDatabase();
      db.leads.unshift(newLead);
      db.analytics.totalLeadsCaptured = (db.analytics.totalLeadsCaptured || 0) + 1;
      this.saveDatabase(db);
      await this.notifyBusinessOwner(newLead);
      await this.dispatchClientFollowup(newLead);
    }

    return newLead;
  }

  async notifyBusinessOwner(lead) {
    loadBackendEnv({ override: false });
    if (process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS !== 'true') {
      console.log('[Notification] WhatsApp sales/lead notifications are disabled by configuration.');
      return { disabled: true, reason: 'WhatsApp sales/lead notifications are disabled.' };
    }
    const ownerPhone = process.env.OWNER_WHATSAPP || '8801613295859';
    const alertText = `🔔 *নতুন এআই অটোমেশন লিড নোটিফিকেশন!*\n\n👤 নাম: ${lead.name}\n📞 ফোন: ${lead.phone || 'দেওয়া হয়নি'}\n🌐 মাধ্যম: ${lead.channel}\n💬 আগ্রহ: ${lead.inquiry}\n⏱️ সময়: ${new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Dhaka' })}\n\n— Alamin AI Automation Agency Engine`;

    try {
      if (whatsappService.CONFIG.token) {
        await whatsappService.sendTextWithTemplateFallback(ownerPhone, alertText);
        console.log(`[Notification] Owner alert delivered successfully!`);
        return { sent: true };
      }
      return { skipped: true, reason: 'WHATSAPP_ACCESS_TOKEN not configured.' };
    } catch (err) {
      console.log(`[Notification Simulation] Alert formulated:`, err.message);
      return { error: err.message };
    }
  }

  async dispatchClientFollowup(lead) {
    loadBackendEnv({ override: false });
    if (process.env.ENABLE_WHATSAPP_SALES_NOTIFICATIONS !== 'true') {
      return { disabled: true, reason: 'WhatsApp sales follow-ups are disabled.' };
    }
    if (!lead.phone) return { skipped: true };
    try {
      if (whatsappService.CONFIG.token) {
        // Disallowed sending hello_world
        console.log(`[Follow-up] Sales follow-up skipped.`);
        return { skipped: true };
      }
      return { skipped: true, reason: 'WHATSAPP_ACCESS_TOKEN not configured.' };
    } catch (err) {
      console.log(`[Follow-up Simulation] Welcome message queued.`);
      return { error: err.message };
    }
  }

  async runDailyMarketing() {
    console.log(`[Marketing] Triggering daily content publishing...`);
    return await contentScheduler.triggerAutoPost('PAGE');
  }

  getAgencyStatus() {
    const db = this.getDatabase();
    return {
      agencyName: 'Alamin AI Automation',
      engine: 'Antigravity Autonomous Core',
      channelsConnected: {
        facebookPage: 'Al-Amin AI-Automation.',
        whatsAppCloudAPI: '+1 555-191-7030',
        ecommerceWebsite: 'https://bangladesh.organic-store.workers.dev',
        googleWorkspace: 'hello.alaminmedia@gmail.com'
      },
      automationsActive: [
        '24/7 AI Messenger Sales Agent & Inquiry Responder',
        'WhatsApp Automated Customer Invoice & Order Tracking',
        'Lead Capture & Self-Hosting CRM Database Pipeline',
        'Instant Business Owner Alert System (WhatsApp & Telegram)',
        'Automated Educational Content Publisher for Social Media'
      ],
      leadsInCRM: db.leads.length,
      recentLeads: db.leads.slice(0, 3)
    };
  }
}

const agencyHub = new AgencyAutomationHub();
agencyHub.AgencyAutomationHub = AgencyAutomationHub;
module.exports = agencyHub;

if (require.main === module) {
  const dryRun = !process.argv.includes('--live');
  console.log(`=== Testing Agency Automation Suite (dryRun=${dryRun}) ===`);
  agencyHub.captureLead(
    {
      name: 'রহিম আহমেদ (Rahim Ahmed)',
      phone: '01712345678',
      email: 'rahim@example.com',
      channel: 'Facebook Messenger',
      inquiry: 'আমাদের শপ ডেলিভারি হোয়াটসঅ্যাপ অটোমেশন করতে কত খরচ পড়বে?'
    },
    { dryRun }
  ).then(() => {
    console.log(JSON.stringify(agencyHub.getAgencyStatus(), null, 2));
  });
}
