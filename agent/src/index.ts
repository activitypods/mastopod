import { existsSync } from 'node:fs';
import path from 'node:path';
import { startAgent } from '@activitypods/agent';

const root = path.resolve(import.meta.dirname, '../..');
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

await startAgent({
  dataDir: process.env.DATA_DIR || path.join(root, 'data'),
  manifestPath: path.join(root, 'frontend', 'app-manifest.json'),
  frontendDir: path.join(root, 'frontend', 'dist')
});
