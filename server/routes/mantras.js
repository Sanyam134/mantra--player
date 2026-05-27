import { queries } from '../db/queries.js';
import { cacheService } from '../services/cache.js';

export default async function (fastify) {
  // GET /api/categories
  fastify.get('/categories', async (request, reply) => {
    const cacheKey = 'categories';
    const cached = cacheService.get(cacheKey);
    if (cached) return cached;

    const categories = queries.getCategories();
    cacheService.set(cacheKey, categories);
    return categories;
  });

  // GET /api/mantras
  fastify.get('/mantras', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'integer', default: 20 },
          offset: { type: 'integer', default: 0 },
          category: { type: 'string' }
        }
      }
    }
  }, async (request, reply) => {
    const { limit, offset, category } = request.query;
    const cacheKey = `mantras:${category || 'all'}:${limit}:${offset}`;
    
    const cached = cacheService.get(cacheKey);
    if (cached) return cached;

    let mantras;
    if (category) {
      mantras = queries.getMantrasByCategory(category, limit, offset);
    } else {
      mantras = queries.getMantras(limit, offset);
    }

    cacheService.set(cacheKey, mantras);
    reply.header('Cache-Control', 'public, max-age=300');
    return mantras;
  });

  // GET /api/mantras/:id
  fastify.get('/mantras/:id', async (request, reply) => {
    const { id } = request.params;
    const cacheKey = `mantra:${id}`;
    
    const cached = cacheService.get(cacheKey);
    if (cached) return cached;

    const mantra = queries.getMantraById(id);
    if (!mantra) {
      return reply.code(404).send({ error: 'Mantra not found' });
    }

    cacheService.set(cacheKey, mantra);
    return mantra;
  });

  // GET /api/search?q=
  fastify.get('/search', {
    schema: {
      querystring: {
        type: 'object',
        required: ['q'],
        properties: {
          q: { type: 'string', minLength: 1 },
          limit: { type: 'integer', default: 20 },
          offset: { type: 'integer', default: 0 }
        }
      }
    }
  }, async (request, reply) => {
    const { q, limit, offset } = request.query;
    const cacheKey = `search:${q}:${limit}:${offset}`;
    
    const cached = cacheService.get(cacheKey);
    if (cached) return cached;

    // FTS5 query formatting - simple word search
    const formattedQuery = q.trim().split(/\s+/).map(word => `${word}*`).join(' ');
    const results = queries.searchMantras(formattedQuery, limit, offset);

    cacheService.set(cacheKey, results);
    return results;
  });
}
