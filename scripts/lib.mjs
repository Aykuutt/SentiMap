// Ortak yardımcılar: proje yolları, Python yolu ve renkli önekli süreç başlatma
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const BACKEND = join(ROOT, 'backend');
export const FRONTEND = join(ROOT, 'frontend');
export const isWindows = process.platform === 'win32';

// Önce backend/.venv içindeki Python, yoksa sistemdeki python
export const venvPython = join(BACKEND, '.venv', isWindows ? 'Scripts/python.exe' : 'bin/python');
export const python = () => (existsSync(venvPython) ? venvPython : isWindows ? 'python' : 'python3');
// npm'i kabuk açmadan çağır: `npm run ...` altında npm_execpath npm-cli.js'i gösterir
const npmCli = process.env.npm_execpath;
export const npm = npmCli ? process.execPath : isWindows ? 'npm.cmd' : 'npm';
export const npmArgs = (args) => (npmCli ? [npmCli, ...args] : args);

const COLORS = { api: '\x1b[35m', web: '\x1b[36m', setup: '\x1b[33m' };
const RESET = '\x1b[0m';

// Komutu çalıştırır, çıktısının her satırına [isim] öneki ekler
export const run = (name, cmd, args, opts = {}) => {
  const child = spawn(cmd, args, {
    cwd: opts.cwd || ROOT,
    env: { ...process.env, PYTHONUNBUFFERED: '1', FORCE_COLOR: '1', ...opts.env },
    shell: isWindows && cmd.endsWith('.cmd'),
    stdio: ['inherit', 'pipe', 'pipe'],
  });
  const prefix = `${COLORS[name] || ''}[${name}]${RESET} `;
  const pipe = (stream, out) => {
    let buf = '';
    stream.on('data', (chunk) => {
      buf += chunk.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop();
      for (const line of lines) out.write(prefix + line + '\n');
    });
    stream.on('end', () => buf && out.write(prefix + buf + '\n'));
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  return child;
};

// Çocuk süreci bitene kadar bekler; hata kodunda reddeder
export const runToEnd = (name, cmd, args, opts) =>
  new Promise((resolve, reject) => {
    const child = run(name, cmd, args, opts);
    child.on('error', reject);
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${name}: ${cmd} ${args.join(' ')} -> çıkış kodu ${code}`))));
  });

// Birden fazla uzun süreli süreci birlikte yönetir: biri kapanırsa hepsi kapanır, Ctrl+C hepsini durdurur
export const supervise = (children) => {
  let stopping = false;
  const stopAll = (code = 0) => {
    if (stopping) return;
    stopping = true;
    for (const c of children) {
      if (c.exitCode === null) {
        if (isWindows) spawn('taskkill', ['/pid', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
        else c.kill('SIGTERM');
      }
    }
    setTimeout(() => process.exit(code), 300);
  };
  for (const c of children) c.on('exit', (code) => stopAll(code ?? 0));
  process.on('SIGINT', () => stopAll(0));
  process.on('SIGTERM', () => stopAll(0));
};
