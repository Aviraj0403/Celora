// Local MongoDB (single-node replica set, data persisted in local-dev/.data). Ctrl+C stops it.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { backend, dataDir, MONGO_PORT, REPLSET, mongoUrl } from './env.mjs';

const require = createRequire(path.join(backend, 'package.json'));
const { MongoMemoryReplSet } = require('mongodb-memory-server');

fs.mkdirSync(dataDir, { recursive: true });
const replSet = await MongoMemoryReplSet.create({
  replSet: { name: REPLSET, count: 1, storageEngine: 'wiredTiger' },
  instanceOpts: [{ port: MONGO_PORT, dbPath: dataDir, storageEngine: 'wiredTiger' }],
});
console.log('MongoDB ready:', mongoUrl());
const stop = async () => { await replSet.stop({ doCleanup: false }); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
setInterval(() => {}, 1 << 30);
