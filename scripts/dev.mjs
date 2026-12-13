import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';

function fail(message) {
  console.error(`[dev] ${message}`);
  process.exit(1);
}

for (const dir of ['server', 'client']) {
  if (!existsSync(path.join(root, dir, 'node_modules'))) fail(`${dir}/node_modules is missing: run "npm run install:all" first.`);
}
if (!existsSync(path.join(root, 'server', '.env'))) {
  fail('server/.env is missing: copy server/.env.example to server/.env and fill it in (README section 5).');
}

let stopping = false;
const children = [];

function start(name, dir) {
  const child = spawn(`npm run dev --prefix ${dir}`, {
    cwd: root,
    stdio: 'inherit',
    shell: true,
    detached: !isWindows,
  });
  child.on('exit', (code) => {
    if (stopping) return;
    console.error(`[dev] The ${name} stopped (exit code ${code}). Stopping the other one too.`);
    stopAll(code || 1);
  });
  children.push(child);
}

function stopTree(child) {
  if (isWindows) {
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    return;
  }
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch (error) {
    if (error.code !== 'ESRCH') console.error(`[dev] Could not stop process ${child.pid}: ${error.message}`);
  }
}

function stopAll(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  children.forEach(stopTree);
  process.exit(exitCode);
}

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));

start('API server', 'server');
start('React dev server', 'client');
