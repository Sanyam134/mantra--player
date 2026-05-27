import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { logger } from './utils/logger.js';
import mantraRoutes from './routes/mantras.js';
import syncRoutes from './routes/sync.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fastify = Fastify({
  logger: false, // Using custom logger
  trustProxy: true,
  connectionTimeout: 5000,
});

// Register static file serving
fastify.register(fastifyStatic, {
  root: path.join(__dirname, '../public'),
  prefix: '/',
  immutable: true,
  maxAge: '1y',
});

// Register API routes
fastify.register(mantraRoutes, { prefix: '/api' });
fastify.register(syncRoutes, { prefix: '/api' });

// Health check
fastify.get('/api/health', async () => {
  const { queries } = await import('./db/queries.js');
  const { cacheService } = await import('./services/cache.js');
  
  return {
    status: 'ok',
    uptime: process.uptime(),
    db: queries.getStats(),
    cache: cacheService.getStats()
  };
});

// Graceful shutdown
const signals = ['SIGINT', 'SIGTERM'];
for (const signal of signals) {
  process.on(signal, async () => {
    logger.info(`Received ${signal}, shutting down...`);
    await fastify.close();
    const { queries } = await import('./db/queries.js');
    queries.close();
    process.exit(0);
  });
}

const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port: parseInt(port), host: '0.0.0.0' });
    logger.info(`Server listening on http://localhost:${port}`);
    console.log(`Server listening on http://localhost:${port}`);
  } catch (err) {
    logger.error('Error starting server', { error: err.message });
    process.exit(1);
  }
};

start();
