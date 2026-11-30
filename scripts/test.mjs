// npm test: backend birim testleri
import { BACKEND, python, runToEnd } from './lib.mjs';

await runToEnd('api', python(), ['-m', 'unittest', 'discover', '-s', 'tests', '-t', '.'], { cwd: BACKEND }).catch((e) => {
  console.error(e.message);
  process.exit(1);
});
