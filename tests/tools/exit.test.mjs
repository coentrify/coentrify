// A script that imports Exit ends by itself once the reader of its output is gone.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const EXIT = pathToFileURL(fileURLToPath(new URL('../../tools/scripts/exit.mjs', import.meta.url))).href;
const LIMIT = 8000;

// Runs a script that imports Exit, closes both its outputs after the first line, and gives how it ended.
async function endsAfterReaderLeft(body) {
  const child = spawn(process.execPath, ['--input-type=module', '-e', `import { Exit } from '${EXIT}';\n${body}`], { stdio: ['ignore', 'pipe', 'pipe'] });
  const timer = setTimeout(() => child.kill('SIGKILL'), LIMIT);
  await once(child.stdout, 'data');
  child.stdout.destroy();
  child.stderr.destroy();
  const [code, signal] = await once(child, 'exit');
  clearTimeout(timer);
  return { code, signal };
}

test('a script whose reader is gone ends by itself, on its own exit code', async () => {
  const ticks = (end) => `let n = 0; const timer = setInterval(() => { console.log(n); console.error(n); if (++n > 10) { clearInterval(timer); ${end} } }, 50);`;
  const [plain, coded, failed] = await Promise.all([ticks(''), ticks('throw new Exit(3);'), ticks("throw new Error('no');")].map(endsAfterReaderLeft));
  assert.deepEqual(plain, { code: 0, signal: null });
  assert.deepEqual(coded, { code: 3, signal: null });
  assert.deepEqual(failed, { code: 1, signal: null });
});
