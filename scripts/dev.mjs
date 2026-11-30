// npm run dev: Flask API (8080) + Vite (5173) birlikte, tek terminalde.
// Tarayıcıda http://localhost:5173 açılır; /api istekleri Vite tarafından Flask'a yönlendirilir.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { BACKEND, FRONTEND, npm, npmArgs, python, run, supervise } from './lib.mjs';

if (!existsSync(join(FRONTEND, 'node_modules'))) {
  console.error('Bağımlılıklar kurulu değil. Önce şunu çalıştırın: npm run setup');
  process.exit(1);
}

// API her zaman 8080'de (vite.config.js proxy hedefi); dışarıdan gelen PORT değişkeni Vite'ı etkilemesin
const api = run('api', python(), [join(BACKEND, 'run.py')], { env: { FLASK_ENV: 'development', PORT: '8080' } });
const web = run('web', npm, npmArgs(['--prefix', 'frontend', 'run', 'dev']));
supervise([api, web]);
