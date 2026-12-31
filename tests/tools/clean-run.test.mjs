// The cases of the Clean Run spec: real runs through the base script, with the system's temporary folder replaced by
// one of the test's own.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const SCRIPT = 'clean-run.mjs';
const PATH = fileURLToPath(new URL(`../../tools/scripts/${SCRIPT}`, import.meta.url));
// Makes the folders its arguments name in the temporary folder, says where, and goes on as long as it is told.
const SUITE = `import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [names = '', wait = '0', code = '0'] = process.argv.slice(2);
for (const name of names.split(',').filter(Boolean)) {
  const folder = name.endsWith('-') ? mkdtempSync(join(tmpdir(), name)) : join(tmpdir(), name);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'app'), 'x');
}
console.log('played in', tmpdir(), process.pid);
setTimeout(() => { process.exitCode = Number(code); }, Number(wait));
`;

let project;
let started = [];
afterEach(() => {
  for (const child of started) {
    child.kill('SIGKILL');
  }
  started = [];
  project?.remove();
  project = undefined;
});

const outer = () => join(project.root, 'outer');
const variables = () => ({ TMPDIR: outer(), TEMP: outer(), TMP: outer() });
const left = () => readdirSync(outer());
function setUp() {
  project = new Project();
  project.write('suite.mjs', SUITE);
  mkdirSync(outer());
}
const run = (...args) => project.within(variables(), SCRIPT, '', '--', 'node', 'suite.mjs', ...args);
function begin(...args) {
  const child = spawn(process.execPath, [PATH, '--', 'node', 'suite.mjs', ...args], { cwd: project.root, env: { ...process.env, ...variables() }, stdio: ['ignore', 'pipe', 'ignore'] });
  started.push(child);
  return new Promise((resolve) => child.stdout.once('data', (text) => resolve({ child, pid: Number(String(text).match(/(\d+)\s*$/)[1]) })));
}

test('a run passes its output and its exit code on, in a temporary folder of its own that goes with it', () => {
  setUp();
  const result = run('', '0', '7');
  assert.equal(result.status, 7);
  assert.match(result.output, /^played in \S+outer\/\S+ \d+\n$/);
  assert.doesNotMatch(result.output, /played in \S+\/outer \d+/);
  assert.deepEqual(left(), []);
});

test('what a run leaves is removed and named by kind, with its number', () => {
  setUp();
  const result = run('app-copy-,app-copy-,user-profile');
  assert.equal(result.status, 0);
  assert.match(result.output, /3 left behind.*app-copy-\* \(2\), user-profile\./);
  assert.deepEqual(left(), []);
});

test('a run told to end takes its folder along', async () => {
  setUp();
  const { child } = await begin('app-copy-', '60000');
  assert.equal(left().length, 1);
  const ended = new Promise((resolve) => child.once('exit', resolve));
  child.kill('SIGTERM');
  assert.equal(await ended, 143);
  assert.deepEqual(left(), []);
});

test('the folder of a killed run stays while its command lives, and goes at the next run after', async () => {
  setUp();
  const { child, pid } = await begin('app-copy-', '60000');
  const ended = new Promise((resolve) => child.once('exit', resolve));
  child.kill('SIGKILL');
  await ended;
  assert.equal(run().status, 0);
  assert.equal(left().length, 1);
  process.kill(pid, 'SIGKILL');
  while (alive(pid)) {
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  assert.match(run().output, /1 folder of a run that was killed/);
  assert.deepEqual(left(), []);
});
function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

test("a Mac's long temporary path gives way to a short one", () => {
  setUp();
  const { output } = project.within({ TMPDIR: '/var/folders/zz/zyxvpxvq6csfxvn_n0000000000000/T' }, SCRIPT, '', '--', 'node', 'suite.mjs');
  assert.match(output, /^played in \/tmp\/clean-run-\d+-\w{6}\/t \d+\n$/);
  assert.equal(existsSync(output.match(/\/tmp\S+/)[0]), false);
});

test("a tool's cache outlives the run, and nothing else in the temporary folder is touched", () => {
  setUp();
  mkdirSync(join(outer(), 'somebody-elses'));
  assert.equal(run('node-compile-cache').output.includes('left behind'), false);
  assert.ok(existsSync(join(outer(), 'node-compile-cache', 'app')));
  project.write('reads.mjs', "import { readFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; console.log(readFileSync(`${tmpdir()}/node-compile-cache/app`, 'utf8'));");
  assert.equal(project.within(variables(), SCRIPT, '', '--', 'node', 'reads.mjs').output, 'x\n');
  assert.deepEqual(left().sort(), ['node-compile-cache', 'somebody-elses']);
});

test('a call with no command says how it is called, and a program that does not exist exits 127', () => {
  setUp();
  const { status, output } = project.within(variables(), SCRIPT, '');
  assert.equal(status, 1);
  assert.match(output, /usage/);
  assert.equal(project.within(variables(), SCRIPT, '', '--', 'no-such-program').status, 127);
  assert.deepEqual(left(), []);
});
