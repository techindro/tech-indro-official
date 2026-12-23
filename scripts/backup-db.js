/**
 * CLI Script: Create timestamped JSON & SQL database backups in backups/
 * Usage: npm run db:backup
 */
require('dotenv').config();
const backupService = require('../src/services/backup');

(async () => {
    try {
        console.log('[Backup] Collecting Tech Indro database snapshot...');
        const res = await backupService.writeLocalBackupSnapshot({
            reason: 'cli',
            includeSecrets: true,
            maxKeep: 20
        });
        console.log('[Backup] Snapshot saved in:', res.backupDir);
        console.log('[Backup] Files:', res.files.join(', '));
        console.log('[Backup] Record counts:', JSON.stringify(res.counts));
        console.log('[Backup] Cloud DB active:', res.storageStatus.persistentCloudDbConfigured);
        process.exit(0);
    } catch (err) {
        console.error('[Backup] Failed:', err.message);
        process.exit(1);
    }
})();
