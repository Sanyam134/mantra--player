import { geetaApi } from './geeta-api.js';
import { queries } from '../db/queries.js';
import { logger } from '../utils/logger.js';
import path from 'path';
import fs from 'fs';

export const syncService = {
  async runSync() {
    logger.info('Starting data sync...');
    console.log('Starting data sync...');

    try {
      const categories = await geetaApi.fetchCategories();
      
      for (const cat of categories) {
        queries.insertCategory(cat.name, cat.name_hi, cat.slug, cat.description);
        const category = queries.getCategoryBySlug(cat.slug);
        
        logger.info(`Syncing mantras for category: ${cat.name}`);
        const mantras = await geetaApi.fetchMantras(cat.id);
        
        for (const m of mantras) {
          const audioLocalPath = m.audio_url ? `audio/${cat.slug}_${m.chapter}_${m.verse}.mp3` : null;
          
          if (m.audio_url) {
            const fullLocalPath = path.join(process.env.DATA_DIR || './data', audioLocalPath);
            if (!fs.existsSync(fullLocalPath)) {
              await geetaApi.downloadAudio(m.audio_url, fullLocalPath);
            }
          }

          queries.insertMantra({
            ...m,
            category_id: category.id,
            audio_local: audioLocalPath
          });
        }
      }

      logger.info('Data sync completed successfully.');
      console.log('Data sync completed successfully.');
    } catch (err) {
      logger.error('Data sync failed', { error: err.message });
      console.error('Data sync failed:', err.message);
      throw err;
    }
  }
};

// Handle --once flag for CLI usage
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('sync.js')) {
  if (process.argv.includes('--once')) {
    syncService.runSync().then(() => {
      queries.close();
      process.exit(0);
    }).catch(() => {
      queries.close();
      process.exit(1);
    });
  }
}
