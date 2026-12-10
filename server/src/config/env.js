import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(here, '..', '..');

/**
 * Minimal .env loader built on Node core modules (fs + path).
 * Existing process.env values always win, so real environment variables override the file.
 */
export function loadEnvFile(filePath = path.join(serverRoot, '.env')) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile();

export const config = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sprints_talent',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  seedTarget: Number(process.env.SEED_TARGET) || 500,
  dataDir: path.resolve(serverRoot, '..', 'data'),
  serverRoot,
});
