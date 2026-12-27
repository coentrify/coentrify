// The cases of the Room spec: the rule for room by itself, and real runs through the base script, with their
// notes in a folder of the test's own.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, test } from 'node:test';
import { bytesOf, heavyCommands, idleOf, macFree, noRoom, peakOf } from '../../tools/scripts/room.mjs';
import { Project } from './project.mjs';

const SCRIPT = 'room.mjs';
const PATH = fileURLToPath(new URL(`../../tools/scripts/${SCRIPT}`, import.meta.url));
const GB = 1024 ** 3;
const ROOM = { heavy: ['node heavy.mjs', 'godot', 'npm run test:e2e'], whole: ['blender'] };
const AWAY = 3600;

let project;
let started = [];
afterEach(() => {
  for (const child of started) {
    child.kill('SIGKILL');
  }
  for (const name of existsSync(runsOf()) ? readdirSync(runsOf()) : []) {
    try {
      process.kill(-Number.parseInt(name, 10), 'SIGKILL');
    } catch {
      // The run has ended by itself.
    }
  }
  started = [];
  project?.remove();
  project = undefined;
});

const runsOf = () => join(project?.root ?? '', 'room-notes', 'runs');
function setUp(room = ROOM) {
  project = new Project({ room });
  project.write('heavy.mjs', "setTimeout(() => {}, Number(process.argv[2] ?? 0)); console.log('played', process.pid);");
}
const variables = () => ({ COENTRIFY_ROOM: join(project.root, 'room-notes'), COENTRIFY_ROOM_RUN: undefined });
const run = (...args) => project.within(variables(), SCRIPT, '', ...args);
const hook = (command) => project.hook(SCRIPT, JSON.stringify({ tool_name: 'Bash', tool_input: { command } }), '--hook');

function begin(args, more = {}) {
  const env = { ...process.env, ...variables(), ...more };
  delete env.COENTRIFY_ROOM_RUN;
  const child = spawn(process.execPath, [PATH, '--', ...args], { cwd: project.root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  started.push(child);
  return new Promise((resolve) => child.stdout.once('data', (text) => resolve({ child, pid: Number(String(text).match(/\d+/)[0]) })));
}
const lives = (pid) => {
  const state = spawnSync('ps', ['-o', 'stat=', '-p', String(pid)], { encoding: 'utf8' }).stdout.trim();
  return state !== '' && !state.startsWith('Z');
};
async function gone(pid) {
  for (let tries = 0; tries < 100 && lives(pid); tries += 1) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return !lives(pid);
}

// The rule by itself.
const machine = { total: 32 * GB, free: 20 * GB, idle: AWAY };
const small = { name: 'godot', whole: false, peak: 2 * GB };
const other = { name: 'npm run test:e2e', whole: false, peak: 2 * GB, held: 2 * GB };

test('a run with nothing beside it starts, whatever is free', () => {
  assert.equal(noRoom(small, [], { ...machine, free: 0, idle: 0 }), undefined);
});
test('a run starts beside another while a quarter of the memory stays free', () => {
  assert.equal(noRoom(small, [other], machine), undefined);
});
test('a run that would take the last quarter is refused, with the figures', () => {
  assert.match(noRoom(small, [other], { ...machine, free: 9 * GB }), /needs 2\.0 GB.*9\.0 GB.*8\.0 GB/);
});
test('memory a run under way has still to take counts as taken', () => {
  assert.match(noRoom(small, [{ ...other, peak: 14 * GB }], machine), /8\.0 GB/);
});
test('a run never measured goes alone, and so does one beside it', () => {
  assert.match(noRoom({ ...small, peak: undefined }, [other], machine), /never been measured/);
  assert.match(noRoom(small, [{ ...other, peak: undefined }], machine), /never been measured/);
});
test('two tools that take the whole machine never run together', () => {
  const blender = { name: 'blender', whole: true, peak: GB };
  assert.match(noRoom(blender, [{ ...blender, held: GB }], machine), /whole machine/);
  assert.equal(noRoom(small, [{ ...blender, held: GB }], machine), undefined);
});
test('while the person is there one heavy run plays at a time', () => {
  assert.match(noRoom(small, [other], { ...machine, idle: 30 }), /at the computer/);
  assert.equal(noRoom(small, [other], { ...machine, idle: undefined }), undefined);
});

test('arguments never measured take the most any run of their kind held', () => {
  const measures = { 'a one': { kind: 'a', peak: 3 }, 'a two': { kind: 'a', peak: 5 }, 'b one': { kind: 'b', peak: 9 } };
  assert.equal(peakOf(measures, { key: 'a one', kind: 'a' }), 3);
  assert.equal(peakOf(measures, { key: 'a new', kind: 'a' }), 5);
  assert.equal(peakOf(measures, { key: 'c', kind: undefined }), undefined);
});

// What the platforms print.
test('figures are read as a Mac prints them', () => {
  assert.equal(bytesOf('8192M+'), 8 * GB);
  assert.equal(bytesOf('8G'), 8 * GB);
  assert.equal(bytesOf('512K-'), 512 * 1024);
  assert.equal(macFree('System-wide memory free percentage: 50%\n', 32 * GB), 16 * GB);
  assert.equal(macFree('nothing', 32 * GB), undefined);
  assert.equal(idleOf('    | |   "HIDIdleTime" = 41000000000\n'), 41);
  assert.equal(idleOf(''), undefined);
});

// The hook.
test('a heavy command is found behind wrappers, in a script and after another command', () => {
  for (const command of ['godot --headless', 'nice -n 5 godot', 'timeout 60 godot', 'timeout -k 5 60s /opt/bin/godot', "bash -c 'godot'", 'cd game && FOO=1 npm run test:e2e -- one', 'blender -b']) {
    assert.equal(heavyCommands(command, ROOM).length, 1, command);
  }
  for (const command of ['echo godot', 'npm run test', 'npm run test:e2e-list', 'git commit -m "godot"', 'grep blender notes.md']) {
    assert.equal(heavyCommands(command, ROOM).length, 0, command);
  }
});
test('the hook refuses a heavy command outside the script, and names the way', () => {
  setUp();
  const result = hook('godot --headless');
  assert.equal(result.status, 2);
  assert.match(result.output, /room\.mjs -- godot --headless/);
  assert.match(result.output, /\(A Shared Computer Keeps Room\)/);
});
test('the hook passes a heavy command through the script, and a project without heavy commands', () => {
  setUp();
  assert.deepEqual(hook('node node_modules/coentrify/src/tools/scripts/room.mjs -- godot --headless'), { status: 0, output: '' });
  project.write('coentrify.json', '{}');
  assert.deepEqual(hook('godot --headless'), { status: 0, output: '' });
});

// Real runs.
test('a run passes its output and its exit code on, and leaves its measure', () => {
  setUp();
  const result = run('--', 'node', 'heavy.mjs', '1500');
  assert.equal(result.status, 0);
  assert.match(result.output, /played/);
  const notes = JSON.parse(readFileSync(join(project.root, 'room-notes', 'measures.json'), 'utf8'));
  assert.ok(Object.values(notes)[0].peak > 0);
  assert.equal(run('--', 'node', '-e', 'process.exitCode = 7').status, 7);
  assert.equal(run('--', 'no-such-program').status, 127);
  assert.deepEqual(readdirSync(join(project.root, 'room-notes', 'runs')), []);
});
test('a second heavy run with no measure is refused, naming the run that plays, and starts once that has ended', async () => {
  setUp();
  const { child } = await begin(['node', 'heavy.mjs', '30000']);
  const refused = run('--', 'node', 'heavy.mjs');
  assert.equal(refused.status, 75);
  assert.match(refused.output, /node heavy\.mjs 30000/);
  assert.match(project.within({ ...variables(), TZ: 'Asia/Tokyo' }, SCRIPT, '', '--list').output, /node heavy\.mjs 30000/);
  assert.match(run('--list').output, /node heavy\.mjs 30000.*(MB|GB)/);
  const ended = new Promise((resolve) => child.once('exit', resolve));
  child.kill('SIGTERM');
  assert.equal(await ended, 143);
  assert.equal(run('--', 'node', 'heavy.mjs').status, 0);
  assert.match(run('--list').output, /no heavy run/);
});
test('--wait holds a run back until there is room', async () => {
  setUp();
  await begin(['node', 'heavy.mjs', '1500']);
  const result = run('--wait', '1', '--', 'node', 'heavy.mjs');
  assert.equal(result.status, 0);
  assert.match(result.output, /waits/);
});
test('a run told to end takes what it started along', async () => {
  setUp();
  project.write('parent.mjs', "import { spawn } from 'node:child_process'; const c = spawn(process.execPath, ['heavy.mjs', '60000']); console.log('played', c.pid); setTimeout(() => {}, 60000);");
  const { child, pid } = await begin(['node', 'parent.mjs']);
  child.kill('SIGTERM');
  assert.ok(await gone(pid));
});
test('a run told to end as it starts ends too', async () => {
  setUp();
  const real = spawnSync('which', ['ps'], { encoding: 'utf8' }).stdout.trim();
  project.write('bin/ps', `#!/bin/sh\nsleep 0.5\nexec ${real} "$@"\n`);
  chmodSync(join(project.root, 'bin/ps'), 0o755);
  const { child, pid } = await begin(['node', 'heavy.mjs', '60000'], { PATH: `${join(project.root, 'bin')}:${process.env.PATH}` });
  const ended = new Promise((resolve) => child.once('exit', resolve));
  child.kill('SIGTERM');
  assert.equal(await ended, 143);
  assert.ok(await gone(pid));
});
test('a run that waits for room ends once it is told to', async () => {
  setUp();
  await begin(['node', 'heavy.mjs', '60000']);
  const waits = spawn(process.execPath, [PATH, '--wait', '5', '--', 'node', 'heavy.mjs', '1'], { cwd: project.root, env: { ...process.env, ...variables() }, stdio: ['ignore', 'pipe', 'pipe'] });
  started.push(waits);
  await new Promise((resolve) => waits.stderr.once('data', resolve));
  const ended = new Promise((resolve) => waits.once('exit', resolve));
  waits.kill('SIGTERM');
  assert.equal(await ended, 143);
  assert.equal(readdirSync(runsOf()).length, 1);
});
test('a run whose caller is gone ends', async () => {
  setUp();
  project.write('caller.mjs', `import { spawn } from 'node:child_process'; spawn(process.execPath, [${JSON.stringify(PATH)}, '--', 'node', 'heavy.mjs', '60000'], { stdio: ['ignore', 'inherit', 'inherit'] });`);
  const caller = spawn(process.execPath, ['caller.mjs'], { cwd: project.root, env: { ...process.env, ...variables() }, stdio: ['ignore', 'pipe', 'inherit'] });
  started.push(caller);
  const pid = await new Promise((resolve) => caller.stdout.once('data', (text) => resolve(Number(String(text).match(/\d+/)[0]))));
  caller.kill('SIGKILL');
  assert.ok(await gone(pid));
});
test('a run whose caller goes as it starts ends', async () => {
  setUp();
  const real = spawnSync('which', ['ps'], { encoding: 'utf8' }).stdout.trim();
  project.write('bin/ps', `#!/bin/sh\nsleep 0.5\nexec ${real} "$@"\n`);
  chmodSync(join(project.root, 'bin/ps'), 0o755);
  project.write('caller.mjs', `import { spawn } from 'node:child_process'; spawn(process.execPath, [${JSON.stringify(PATH)}, '--', 'node', 'heavy.mjs', '60000'], { stdio: ['ignore', 'inherit', 'inherit'] });`);
  const env = { ...process.env, ...variables(), PATH: `${join(project.root, 'bin')}:${process.env.PATH}` };
  const caller = spawn(process.execPath, ['caller.mjs'], { cwd: project.root, env, stdio: ['ignore', 'pipe', 'inherit'] });
  started.push(caller);
  const pid = await new Promise((resolve) => caller.stdout.once('data', (text) => resolve(Number(String(text).match(/\d+/)[0]))));
  caller.kill('SIGKILL');
  assert.ok(await gone(pid));
});
test('a run whose script was killed still counts, and the next start ends it', async () => {
  setUp();
  const { child, pid } = await begin(['node', 'heavy.mjs', '60000']);
  child.kill('SIGKILL');
  await new Promise((resolve) => child.once('exit', resolve));
  assert.ok(lives(pid));
  assert.match(run('--list').output, /caller is gone/);
  assert.equal(run('--', 'node', 'heavy.mjs').status, 0);
  assert.ok(await gone(pid));
});
test('a run far past its longest time is ended and named', () => {
  setUp();
  assert.equal(run('--', 'node', 'heavy.mjs', '1500').status, 0);
  const file = join(project.root, 'room-notes', 'measures.json');
  const notes = JSON.parse(readFileSync(file, 'utf8'));
  const [key] = Object.keys(notes);
  writeFileSync(file, JSON.stringify({ [key.replace(/ 1500$/, ' 60000')]: { peak: 1, longest: 0.2 } }));
  const result = project.within({ ...variables(), COENTRIFY_ROOM_LEAST: '0.5' }, SCRIPT, '', '--', 'node', 'heavy.mjs', '60000');
  assert.equal(result.status, 124);
  assert.match(result.output, /twice the longest/);
});
test('a run inside a run starts at once', () => {
  setUp();
  const result = run('--', 'node', PATH, '--', 'node', 'heavy.mjs');
  assert.equal(result.status, 0);
  assert.match(result.output, /played/);
});
test('a call with no command says how it is called', () => {
  setUp();
  assert.equal(run().status, 1);
  assert.match(run().output, /usage/);
  assert.equal(existsSync(join(project.root, 'room-notes')), false);
});
