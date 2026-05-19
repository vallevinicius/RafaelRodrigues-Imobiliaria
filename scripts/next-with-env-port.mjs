import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseEnvPort(fileContent) {
  const lines = fileContent.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const match = trimmed.match(/^PORT\s*=\s*(.*)$/);
    if (!match) {
      continue;
    }

    const rawValue = match[1].trim();
    const unquoted = rawValue.replace(/^['\"]|['\"]$/g, '');
    if (unquoted) {
      return unquoted;
    }
  }

  return undefined;
}

function resolvePort() {
  const direct = process.env.PORT?.trim();
  if (direct) {
    return direct;
  }

  const envFiles = ['.env.local', '.env'];
  for (const envFile of envFiles) {
    const envPath = path.join(process.cwd(), envFile);
    if (!fs.existsSync(envPath)) {
      continue;
    }

    const content = fs.readFileSync(envPath, 'utf8');
    const port = parseEnvPort(content);
    if (port) {
      return port;
    }
  }

  return '3000';
}

const [command = 'dev', ...forwardArgs] = process.argv.slice(2);
const port = resolvePort();
const nextBinPath = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');

const child = spawn(process.execPath, [nextBinPath, command, '-p', port, ...forwardArgs], {
  stdio: 'inherit',
  env: process.env,
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
