// Wrapper entry the service runs: it starts the Python app in the same
// build output and exits when it does. The platform gives the process its
// port as PORT, which app.py already binds on 0.0.0.0.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

const child = spawn('python3', [path.join(here, 'app.py')], {
  cwd: here,
  env: { ...process.env, PYTHONPATH: path.join(here, 'vendor') },
  stdio: 'inherit',
});

child.on('error', (error) => {
  console.error('Failed to start python3:', error);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 1);
  }
});

function forward(signal) {
  child.kill(signal);
}
process.on('SIGTERM', () => forward('SIGTERM'));
process.on('SIGINT', () => forward('SIGINT'));
