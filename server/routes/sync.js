import { syncService } from '../services/sync.js';

export default async function (fastify) {
  // POST /api/sync
  fastify.post('/sync', async (request, reply) => {
    // Run sync in background
    syncService.runSync().catch(err => {
      console.error('Manual sync failed:', err);
    });
    
    return { status: 'sync_started' };
  });
}
