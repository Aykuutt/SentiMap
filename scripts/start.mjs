// npm start: frontend'i derler (backend/dist) ve her şeyi tek Flask sunucusundan yayınlar.
// Tarayıcıda http://localhost:8080 açılır.
import { join } from 'node:path';
import { BACKEND, npm, npmArgs, python, run, runToEnd, supervise } from './lib.mjs';

await runToEnd('web', npm, npmArgs(['--prefix', 'frontend', 'run', 'build']));
const api = run('api', python(), [join(BACKEND, 'run.py')], { env: { FLASK_ENV: 'production' } });
supervise([api]);
