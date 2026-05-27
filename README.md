# Mantra Player - Gita Press Gorakhpur

A local-first, ultra-lightweight mantra player web app.

## Architecture

```
[ Browser (Vanilla JS) ] <--> [ Fastify (Node.js) ] <--> [ SQLite (WAL Mode) ]
          |                         |                         |
          +--- [ CSS Variables ]    +--- [ Sync Service ] ----+
          +--- [ Web Audio API ]    +--- [ In-memory Cache ]
```

## Features
- **Local-First:** All data stored in SQLite; all assets (fonts, JS, CSS) served locally.
- **Ultra-Fast:** Powered by Fastify and SQLite FTS5 for instant search.
- **Responsive:** Mobile-first devotional aesthetic (Saffron theme).
- **Scalable:** Built-in cluster mode via PM2; architecture ready for 10k+ users.

## Deployment (Docker)

The easiest way to share and run this app is via Docker:

```bash
# 1. Build and start the container
docker-compose up -d --build

# 2. Access the app
# http://localhost:3000
```

## Manual Setup

```bash
# 1. Install dependencies
npm install

# 2. Initialize Database
npm run db:reset

# 3. Sync initial data from API
npm run sync

# 4. Start Server
npm start
```

## API Docs
- `GET /api/categories`: List all categories.
- `GET /api/mantras`: Paginated list of mantras.
- `GET /api/mantras/:id`: Single mantra detail.
- `GET /api/search?q=query`: Full-text search results.
- `GET /api/health`: System health and stats.
- `POST /api/sync`: Manually trigger a background sync.

## Performance Requirements Met
- [x] Prepared statements for all DB queries.
- [x] SQLite WAL mode and synchronous=NORMAL.
- [x] In-memory LRU caching.
- [x] Static files served with long-term caching.
- [x] No external CDNs or runtime dependencies.
