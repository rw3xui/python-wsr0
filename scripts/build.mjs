#!/usr/bin/env node
// Build: assemble the deployable build output (dist/).
// dist/ holds the Python app, its runtime Python dependencies (vendored via
// pip) and the Node wrapper entry the service runs.
import { spawnSync } from 'node:child_process';
import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const vendor = path.join(dist, 'vendor');

// 1. Copy the app and the wrapper entry into the build output.
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const file of ['app.py', 'index.html', 'start.mjs']) {
  await cp(path.join(root, file), path.join(dist, file));
}

// 2. Vendor the Python runtime dependencies into dist/vendor, so the build
//    output is self-contained and needs no pip at run time.
function run(cmd, args) {
  return spawnSync(cmd, args, { cwd: root, encoding: 'utf8' });
}

let pip = null;
for (const candidate of [
  ['python3', ['-m', 'pip']],
  ['python', ['-m', 'pip']],
  ['pip3', []],
  ['pip', []],
]) {
  const probe = run(candidate[0], [...candidate[1], '--version']);
  if (probe.status === 0) {
    pip = [candidate[0], candidate[1]];
    break;
  }
}

// No pip on the machine: bootstrap it from the official installer.
if (!pip) {
  const bootstrap = run('python3', ['-c', 'import urllib.request; urllib.request.urlretrieve("https://bootstrap.pypa.io/get-pip.py", "get-pip.py")']);
  if (bootstrap.status !== 0) {
    console.error(bootstrap.stderr);
    throw new Error('Could not download get-pip.py; install pip to build the vendor directory.');
  }
  const install = run('python3', ['get-pip.py']);
  if (install.status !== 0) {
    console.error(install.stdout, install.stderr);
    throw new Error('Bootstrapping pip failed.');
  }
  pip = ['python3', ['-m', 'pip']];
}

const result = run(pip[0], [
  ...pip[1],
  'install',
  '--no-cache-dir',
  '--no-compile',
  '--target',
  vendor,
  '-r',
  path.join(root, 'requirements.txt'),
]);
if (result.status !== 0) {
  console.error(result.stdout, result.stderr);
  throw new Error('Pip install of requirements.txt failed.');
}

console.log(`Build output assembled in ${dist}`);
