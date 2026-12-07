// One-time (safe to re-run) onboarding of the Celora tenant on the LOCAL stack.
// Needs db.mjs and api.mjs running. Goes through the real platform API for the superadmin sign-in and tenant creation.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { backend, backendEnv, here, localSecrets, mongoUrl, API_PORT } from './env.mjs';

const API = `http://127.0.0.1:${API_PORT}/v1/api`;
const s = localSecrets();
const tsx = path.join(backend, 'node_modules/tsx/dist/cli.mjs');
const run = (script, extra) => {
  const r = spawnSync(process.execPath, [tsx, script], { cwd: backend, env: backendEnv(extra), stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
const call = async (url, { token, body, method = body ? 'POST' : 'GET' } = {}) => {
  const res = await fetch(API + url, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${JSON.stringify(json)}`);
  return json;
};

console.log('1/3 platform superadmin');
run('src/scripts/seedSuperAdmin.ts', {
  SEED_SUPERADMIN_USERNAME: s.superadmin.userName,
  SEED_SUPERADMIN_EMAIL: s.superadmin.email,
  SEED_SUPERADMIN_PASSWORD: s.superadmin.password,
});

console.log('2/3 Celora tenant');
const login = await call('/auth/signIn', { body: { userName: s.superadmin.userName, email: s.superadmin.email, password: s.superadmin.password } });
const list = await call('/superadmin/tenants', { token: login.token });
const tenants = Array.isArray(list) ? list : list.tenants ?? list.data ?? [];
if (tenants.some((t) => t.name === 'Celora')) {
  console.log('Celora tenant already exists, leaving it as it is.');
} else {
  const made = await call('/superadmin/tenants', {
    token: login.token,
    body: {
      name: 'Celora',
      domains: ['celora.localhost'],
      dbUri: mongoUrl('celora'),
      industry: 'beauty',
      theme: { primaryColor: '#C94F72', secondaryColor: '#5B1F45', logoUrl: '' },
      adminUser: { email: s.storeAdmin.email, password: s.storeAdmin.password },
    },
  });
  console.log('Created tenant, projectId', made.tenant?.projectId);
}

console.log('3/3 store settings and sample catalogue');
run(path.join(here, 'seed-catalog.ts'), { CELORA_DB_URI: mongoUrl('celora') });
console.log(`\nDone. Logins are in ${path.join(here, '.secrets.json')}`);
