import Database from 'better-sqlite3';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const DATA_DIR = process.env.DATA_DIR || './data';
const DB_PATH = path.join(DATA_DIR, 'mantras.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');

// Categories
const getCategoriesStmt = db.prepare('SELECT * FROM categories ORDER BY name ASC');
const getCategoryBySlugStmt = db.prepare('SELECT * FROM categories WHERE slug = ?');
const insertCategoryStmt = db.prepare(`
  INSERT INTO categories (name, name_hi, slug, description)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(slug) DO UPDATE SET
    name=excluded.name,
    name_hi=excluded.name_hi,
    description=excluded.description
`);

// Mantras
const getMantrasStmt = db.prepare(`
  SELECT m.*, c.name as category_name 
  FROM mantras m
  JOIN categories c ON m.category_id = c.id
  ORDER BY m.chapter ASC, m.verse ASC
  LIMIT ? OFFSET ?
`);

const getMantrasByCategoryStmt = db.prepare(`
  SELECT m.*, c.name as category_name 
  FROM mantras m
  JOIN categories c ON m.category_id = c.id
  WHERE c.slug = ?
  ORDER BY m.chapter ASC, m.verse ASC
  LIMIT ? OFFSET ?
`);

const getMantraByIdStmt = db.prepare(`
  SELECT m.*, c.name as category_name 
  FROM mantras m
  JOIN categories c ON m.category_id = c.id
  WHERE m.id = ?
`);

const searchMantrasStmt = db.prepare(`
  SELECT m.*, c.name as category_name, snippet(mantras_fts, 0, '<b>', '</b>', '...', 10) as highlight
  FROM mantras_fts f
  JOIN mantras m ON f.rowid = m.id
  JOIN categories c ON m.category_id = c.id
  WHERE mantras_fts MATCH ?
  ORDER BY rank
  LIMIT ? OFFSET ?
`);

const insertMantraStmt = db.prepare(`
  INSERT INTO mantras (category_id, title, title_hi, shloka, meaning, audio_url, audio_local, chapter, verse, tags)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(chapter, verse, category_id) DO UPDATE SET
    title=excluded.title,
    title_hi=excluded.title_hi,
    shloka=excluded.shloka,
    meaning=excluded.meaning,
    audio_url=excluded.audio_url,
    audio_local=COALESCE(audio_local, excluded.audio_local),
    tags=excluded.tags,
    synced_at=unixepoch()
`);

const getStatsStmt = db.prepare(`
  SELECT 
    (SELECT COUNT(*) FROM mantras) as mantra_count,
    (SELECT COUNT(*) FROM categories) as category_count
`);

export const queries = {
  getCategories: () => getCategoriesStmt.all(),
  getCategoryBySlug: (slug) => getCategoryBySlugStmt.get(slug),
  insertCategory: (name, name_hi, slug, description) => insertCategoryStmt.run(name, name_hi, slug, description),
  
  getMantras: (limit = 20, offset = 0) => getMantrasStmt.all(limit, offset),
  getMantrasByCategory: (slug, limit = 20, offset = 0) => getMantrasByCategoryStmt.all(slug, limit, offset),
  getMantraById: (id) => getMantraByIdStmt.get(id),
  
  searchMantras: (query, limit = 20, offset = 0) => searchMantrasStmt.all(query, limit, offset),
  
  insertMantra: (mantra) => insertMantraStmt.run(
    mantra.category_id,
    mantra.title,
    mantra.title_hi,
    mantra.shloka,
    mantra.meaning,
    mantra.audio_url,
    mantra.audio_local,
    mantra.chapter,
    mantra.verse,
    JSON.stringify(mantra.tags || [])
  ),
  
  getStats: () => getStatsStmt.get(),
  
  close: () => db.close()
};
