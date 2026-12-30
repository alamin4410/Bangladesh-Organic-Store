/**
 * Automated Database & CRM Snapshot Backup Service
 * Backs up both agency_crm_leads.json and Database/store_data.json with retention pruning.
 */

const fs = require('fs');
const path = require('path');

class BackupAutomationService {
  constructor(options = {}) {
    this.backupDir = options.backupDir || path.join(__dirname, '../backups');
    this.sourceCrmPath = options.sourceCrmPath || path.join(__dirname, '../agency_crm_leads.json');
    this.sourceStoreDbPath = options.sourceStoreDbPath || path.join(__dirname, '../../../database/store_data.json');
    this.maxRetentionPerPrefix = options.maxRetentionPerPrefix || 30;

    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  pruneOldBackups(prefix) {
    try {
      const files = fs.readdirSync(this.backupDir)
        .filter((f) => f.startsWith(prefix) && f.endsWith('.json'))
        .sort(); // ISO timestamp naming sorts chronologically

      if (files.length <= this.maxRetentionPerPrefix) return 0;
      const toDelete = files.slice(0, files.length - this.maxRetentionPerPrefix);
      for (const file of toDelete) {
        fs.unlinkSync(path.join(this.backupDir, file));
      }
      return toDelete.length;
    } catch {
      return 0;
    }
  }

  createDailyBackup() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const created = [];
    const missing = [];
    let prunedCount = 0;

    const targets = [
      { prefix: 'crm_backup_', src: this.sourceCrmPath },
      { prefix: 'store_backup_', src: this.sourceStoreDbPath }
    ];

    for (const target of targets) {
      if (fs.existsSync(target.src)) {
        const backupFile = path.join(this.backupDir, `${target.prefix}${timestamp}.json`);
        const data = fs.readFileSync(target.src, 'utf8');
        fs.writeFileSync(backupFile, data, 'utf8');
        created.push(backupFile);
        prunedCount += this.pruneOldBackups(target.prefix);
        console.log(`[Backup Automation] Snapshot created: ${path.basename(backupFile)}`);
      } else {
        missing.push(target.src);
      }
    }

    if (created.length === 0) {
      return { success: false, reason: 'NOT_FOUND', missing };
    }

    return {
      success: true,
      backupFile: created[0],
      backupFiles: created,
      prunedCount,
      missing,
      timestamp
    };
  }
}

const backupInstance = new BackupAutomationService();
backupInstance.BackupAutomationService = BackupAutomationService;
module.exports = backupInstance;

if (require.main === module) {
  console.log(JSON.stringify(backupInstance.createDailyBackup(), null, 2));
}
