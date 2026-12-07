// Runs central-ecommerce-admin against the LOCAL API. The admin repo's own .env (production API) is not changed:
// a variable set in the process environment takes priority over .env files in Vite.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { here, API_PORT } from './env.mjs';

const admin = path.resolve(here, '../../central-ecommerce-admin');
spawn(process.execPath, [path.join(admin, 'node_modules/vite/bin/vite.js'), '--port', '5173', '--strictPort'], {
  cwd: admin,
  env: { ...process.env, VITE_API_BASE_URL: `http://localhost:${API_PORT}/v1/api` },
  stdio: 'inherit',
}).on('exit', (code) => process.exit(code ?? 0));
