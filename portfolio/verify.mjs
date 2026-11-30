import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const result = spawnSync(process.execPath, [
  'node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2),
], { cwd, stdio: 'inherit' });

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
