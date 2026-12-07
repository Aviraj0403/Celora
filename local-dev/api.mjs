// Runs the central-ecommerce API against the local database only.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { backend, backendEnv } from './env.mjs';

const tsx = path.join(backend, 'node_modules/tsx/dist/cli.mjs');
spawn(process.execPath, [tsx, 'index.ts'], { cwd: backend, env: backendEnv(), stdio: 'inherit' })
  .on('exit', (code) => process.exit(code ?? 0));
