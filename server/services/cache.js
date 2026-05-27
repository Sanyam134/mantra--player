import NodeCache from 'node-cache';

// stdTTL: 60 seconds, checkperiod: 120 seconds
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

export const cacheService = {
  get: (key) => cache.get(key),
  set: (key, value, ttl) => cache.set(key, value, ttl),
  del: (key) => cache.del(key),
  flush: () => cache.flushAll(),
  getStats: () => cache.getStats()
};
