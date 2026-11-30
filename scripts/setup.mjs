// npm run setup: ilk kurulum. Python sanal ortamı + backend paketleri + frontend paketleri + .env
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { BACKEND, ROOT, isWindows, npm, npmArgs, runToEnd, venvPython } from './lib.mjs';

if (!existsSync(venvPython)) {
  console.log('Python sanal ortamı oluşturuluyor (backend/.venv)...');
  await runToEnd('setup', isWindows ? 'python' : 'python3', ['-m', 'venv', join(BACKEND, '.venv')]);
}
console.log('Backend paketleri kuruluyor...');
await runToEnd('setup', venvPython, ['-m', 'pip', 'install', '-q', '-r', join(BACKEND, 'requirements.txt')]);

console.log('Frontend paketleri kuruluyor...');
await runToEnd('setup', npm, npmArgs(['--prefix', 'frontend', 'install']));

const envFile = join(ROOT, '.env');
if (!existsSync(envFile)) {
  copyFileSync(join(ROOT, '.env.example'), envFile);
  console.log('.env oluşturuldu: API anahtarlarınızı bu dosyaya yazın.');
}
console.log('\nKurulum tamam. Başlatmak için: npm run dev');
