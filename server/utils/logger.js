import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const LOG_FILE = process.env.LOG_FILE || './logs/app.log';
const LOG_DIR = path.dirname(LOG_FILE);

if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const logStream = fs.createWriteStream(LOG_FILE, { flags: 'a' });

function format(level, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const metaStr = Object.keys(meta).length ? ` | ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}\n`;
}

export const logger = {
  info: (msg, meta) => logStream.write(format('info', msg, meta)),
  warn: (msg, meta) => logStream.write(format('warn', msg, meta)),
  error: (msg, meta) => logStream.write(format('error', msg, meta)),
  debug: (msg, meta) => {
    if (process.env.NODE_ENV === 'development') {
      logStream.write(format('debug', msg, meta));
    }
  }
};
