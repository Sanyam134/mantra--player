import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const DATA_DIR = process.env.DATA_DIR || './data';
const DB_PATH = path.join(DATA_DIR, 'mantras.db');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function initDb(reset = false) {
  if (reset && fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('Database reset: existing file deleted.');
  }

  const db = new Database(DB_PATH);

  // Performance settings
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = NORMAL');

  // Schema creation
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      name_hi TEXT,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      created_at INTEGER DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS mantras (
      id INTEGER PRIMARY KEY,
      category_id INTEGER REFERENCES categories(id),
      title TEXT NOT NULL,
      title_hi TEXT,
      shloka TEXT,
      meaning TEXT,
      audio_url TEXT,
      audio_local TEXT,
      chapter INTEGER,
      verse INTEGER,
      tags TEXT,
      synced_at INTEGER DEFAULT (unixepoch()),
      UNIQUE(chapter, verse, category_id)
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS mantras_fts USING fts5(
      title, title_hi, shloka, meaning, tags,
      content='mantras', content_rowid='id'
    );

    -- Triggers to keep FTS index in sync
    CREATE TRIGGER IF NOT EXISTS mantras_ai AFTER INSERT ON mantras BEGIN
      INSERT INTO mantras_fts(rowid, title, title_hi, shloka, meaning, tags)
      VALUES (new.id, new.title, new.title_hi, new.shloka, new.meaning, new.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS mantras_ad AFTER DELETE ON mantras BEGIN
      INSERT INTO mantras_fts(mantras_fts, rowid, title, title_hi, shloka, meaning, tags)
      VALUES('delete', old.id, old.title, old.title_hi, old.shloka, old.meaning, old.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS mantras_au AFTER UPDATE ON mantras BEGIN
      INSERT INTO mantras_fts(mantras_fts, rowid, title, title_hi, shloka, meaning, tags)
      VALUES('delete', old.id, old.title, old.title_hi, old.shloka, old.meaning, old.tags);
      INSERT INTO mantras_fts(rowid, title, title_hi, shloka, meaning, tags)
      VALUES (new.id, new.title, new.title_hi, new.shloka, new.meaning, new.tags);
    END;
  `);

  console.log('Database initialized successfully.');
  return db;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('setup.js')) {
  const reset = process.argv.includes('--reset');
  initDb(reset);
}
