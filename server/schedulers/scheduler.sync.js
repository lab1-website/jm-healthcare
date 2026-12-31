import cron from 'node-cron';
import { ENV } from '../config/config.env.js';
import { syncTestsCatalog } from '../services/service.lifecareserver.js';

let bootTimer = null;
let cronTask = null;

export function startSyncScheduler() {
  if (!ENV.ENABLE_AUTO_SYNC) {
    console.info('[scheduler] Automatic LIS test sync disabled via ENABLE_AUTO_SYNC=false.');
    return;
  }

  if (!ENV.LIFECARE_SERVER_URL) {
    console.info('[scheduler] Skipping LIS sync schedule — LIFECARE_SERVER_URL not set.');
    return;
  }

  // Initial sync 4 seconds after server boot (matching your existing lab setup)
  bootTimer = setTimeout(async () => {
    try {
      await syncTestsCatalog();
    } catch (err) {
      console.error('[scheduler] Initial boot LIS test sync failed:', err.message);
    }
  }, 4000);

  // Recurring daily sync (default: midnight 0 0 * * *)
  if (cron.validate(ENV.SYNC_CRON)) {
    cronTask = cron.schedule(ENV.SYNC_CRON, async () => {
      try {
        console.log(`[scheduler] Running scheduled LIS test sync (${ENV.SYNC_CRON})...`);
        await syncTestsCatalog();
      } catch (err) {
        console.error('[scheduler] Scheduled LIS test sync failed:', err.message);
      }
    });
    console.log(`[scheduler] Scheduled daily LIS test sync with cron: ${ENV.SYNC_CRON}`);
  } else {
    console.warn(`[scheduler] Invalid SYNC_CRON expression "${ENV.SYNC_CRON}"; cron skipped.`);
  }
}

export function stopSyncScheduler() {
  if (bootTimer) clearTimeout(bootTimer);
  if (cronTask) cronTask.stop();
}
