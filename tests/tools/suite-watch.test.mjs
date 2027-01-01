// The cases of the Suite Watch spec, run against the base scripts under vitest.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const WATCH = join(ROOT, 'tools/scripts/suite-watch.mjs');
const SETUP = join(ROOT, 'tools/scripts/suite-watch-setup.mjs');
const VITEST = join(ROOT, 'node_modules/vitest/vitest.mjs');

let folder;
afterEach(() => {
  if (folder) {
    rmSync(folder, { recursive: true, force: true });
  }
  folder = undefined;
});

const BROWSER =
  "import { playwright } from '@vitest/browser-playwright';\n" +
  `const browser = { enabled: true, headless: true, provider: playwright(${JSON.stringify(launch())}), instances: [{ browser: "chromium" }] };\n`;

// How the browser starts: Playwright's own build, or the one the machine keeps beside it under the plain name chromium
// when it holds another build than this Playwright asks for.
function launch() {
  const kept = join(process.env.PLAYWRIGHT_BROWSERS_PATH ?? '', 'chromium');
  const own = existsSync(chromium.executablePath());
  return own || !process.env.PLAYWRIGHT_BROWSERS_PATH || !existsSync(kept) ? {} : { launchOptions: { executablePath: kept } };
}

// Runs a suite of one file under the watch, with an idle time of the seconds given, in a browser where asked.
function suite(cases, idle, { inBrowser = false, output = '' } = {}) {
  folder = mkdtempSync(join(tmpdir(), 'coentrify-suite-'));
  symlinkSync(join(ROOT, 'node_modules'), join(folder, 'node_modules'));
  // The setup file stands inside the project, as it does under node_modules, since a browser run serves no file outside it.
  copyFileSync(SETUP, join(folder, 'suite-watch-setup.mjs'));
  writeFileSync(
    join(folder, 'vitest.config.mjs'),
    `${inBrowser ? BROWSER : ''}export default { test: { reporters: ['default', ${JSON.stringify(WATCH)}], setupFiles: ['./suite-watch-setup.mjs'], include: ['*.test.mjs']${inBrowser ? ', browser' : ''} } };\n`,
  );
  writeFileSync(join(folder, 'lamp.test.mjs'), cases);
  const started = Date.now();
  const result = spawnSync(process.execPath, [VITEST, 'run'], {
    cwd: folder,
    encoding: 'utf8',
    timeout: 120_000,
    env: { ...process.env, COENTRIFY_SUITE_IDLE: String(idle), COENTRIFY_SUITE_OUTPUT: output, CI: 'true' },
    maxBuffer: 256 * 1024 * 1024,
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}`, seconds: (Date.now() - started) / 1_000 };
}

test('a case that blocks in a synchronous call ends the run within seconds, with exit code 1, naming the case', () => {
  const result = suite(
    "import { spawnSync } from 'node:child_process';\nimport { describe, test } from 'vitest';\n" +
      "describe('lamp', () => {\n  test('lights', () => {});\n  test('waits on input', () => { spawnSync('sleep', ['600']); });\n});\n",
    3,
  );
  assert.equal(result.status, 1, result.output);
  assert.ok(result.seconds < 60, `the run took ${result.seconds} s`);
  assert.match(result.output, /suite watch: nothing moved for 3 s, so the run ends as hung, with exit code 1\. The cases running:\n- lamp\.test\.mjs > lamp > waits on input/);
  const left = spawnSync('ps', ['-A', '-o', 'args='], { encoding: 'utf8' }).stdout.split('\n').filter((line) => line === 'sleep 600');
  assert.deepEqual(left, []);
});

test('a suite whose cases keep moving passes, however long it runs', () => {
  const result = suite(
    "import { test } from 'vitest';\nconst pause = () => new Promise((done) => setTimeout(done, 1_500));\n" +
      "for (const name of ['one', 'two', 'three', 'four']) test(name, pause);\n",
    3,
  );
  assert.equal(result.status, 0, result.output);
  assert.doesNotMatch(result.output, /suite watch/);
});

test('a case that prints without end is ended at the limit on its output, naming the case and the line it repeats', () => {
  const result = suite(
    "import { describe, test } from 'vitest';\n" +
      "describe('lamp', () => {\n  test('lights', () => { console.log('on'); });\n" +
      "  test('never stops', async () => { for (;;) { console.error('the lamp is out'); await new Promise((done) => setImmediate(done)); } });\n});\n",
    30,
    { output: '0.02' },
  );
  assert.equal(result.status, 1, result.output);
  assert.ok(result.seconds < 60, `the run took ${result.seconds} s`);
  assert.match(result.output, /suite watch: the cases printed more than 0\.02 MB, so the run ends, with exit code 1\. The most came from lamp\.test\.mjs > lamp > never stops/);
  assert.match(result.output, /\n- \d{3,} times: the lamp is out/);
  assert.ok(result.output.length < 2_000_000, `${result.output.length} characters came out`);
});

test('a suite that prints less than the limit passes with no word from the watch', () => {
  const result = suite("import { test } from 'vitest';\ntest('lights', () => { for (let at = 0; at < 200; at += 1) console.log('on'); });\n", 30, { output: '0.02' });
  assert.equal(result.status, 0, result.output);
  assert.doesNotMatch(result.output, /suite watch/);
});

test('a failing case fails the run as before, with no word from the watch', () => {
  const result = suite("import { expect, test } from 'vitest';\ntest('lights', () => expect(1).toBe(2));\n", 3);
  assert.equal(result.status, 1, result.output);
  assert.doesNotMatch(result.output, /suite watch/);
});

test('a run in a browser, the setup file named, passes', () => {
  const result = suite("import { expect, test } from 'vitest';\ntest('lights', () => expect(document.body).toBeTruthy());\n", 30, { inBrowser: true });
  assert.equal(result.status, 0, result.output);
});
