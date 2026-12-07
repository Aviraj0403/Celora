// Shared settings for the LOCAL Celora stack. Nothing here may point at a live service.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const here = path.dirname(fileURLToPath(import.meta.url));
export const backend = path.resolve(here, '../../central-ecommerce');
export const dataDir = path.join(here, '.data');
export const MONGO_PORT = 27018;
export const API_PORT = 1005;
export const REPLSET = 'celorars';
export const mongoUrl = (db = '') => `mongodb://127.0.0.1:${MONGO_PORT}/${db}?replicaSet=${REPLSET}`;

/** Random secrets generated once per machine and kept out of git. */
export function localSecrets() {
  const file = path.join(here, '.secrets.json');
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const pw = () => crypto.randomBytes(12).toString('base64url');
  const key = () => crypto.randomBytes(48).toString('hex');
  const s = {
    access: key(), refresh: key(), jwt: key(),
    superadmin: { userName: 'localsuperadmin', email: 'superadmin@platform.localhost', password: pw() },
    storeAdmin: { email: 'admin@celora.localhost', password: pw() },
  };
  fs.writeFileSync(file, JSON.stringify(s, null, 2));
  return s;
}

/** Environment for backend processes: every key in the backend .env is blanked, then local values are set. */
export function backendEnv(extra = {}) {
  const env = { ...process.env };
  const envFile = path.join(backend, '.env');
  if (fs.existsSync(envFile)) {
    for (const m of fs.readFileSync(envFile, 'utf8').matchAll(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/gm)) env[m[1]] = '';
  }
  const s = localSecrets();
  return {
    ...env,
    NODE_ENV: 'development',
    PORT: String(API_PORT),
    MONGO_URL: mongoUrl(),
    REDIS_URL: 'redis://127.0.0.1:6379/7',
    ACCESS_TOKEN_SECRET: s.access,
    REFRESH_TOKEN_SECRET: s.refresh,
    JWTSECRET: s.jwt,
    CRON_ENABLED: 'false',
    SHIPROCKET_ENABLED: 'false',
    SHIPROCKET_AUTO_CREATE: 'false',
    ...extra,
  };
}
