// The cases of the Agent Watch spec, run against the base script on a session's records and real processes.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readdirSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { foldersIn, secondsOf } from '../../tools/scripts/agent-watch.mjs';
import { Project } from './project.mjs';

const SCRIPTS = fileURLToPath(new URL('../../tools/scripts/', import.meta.url));
const WATCH = join(SCRIPTS, 'agent-watch.mjs');
const SESSION = '.git/session.jsonl';
const LOOK_SECONDS = 0.3;
const ENDS_WITHIN = 20_000;
const LOOKS_ON = 2_500;
const BUSY = 'for (;;) {}';

let project;
let started = [];
afterEach(async () => {
  await Promise.all(started.map((child) => new Promise((done) => {
    child.once('exit', done);
    if (child.exitCode !== null || child.signalCode !== null || !child.kill('SIGKILL')) {
      done();
    }
  })));
  started = [];
  project?.remove();
  project = undefined;
});

const entry = (text, cwd) => `${JSON.stringify({ type: 'user', cwd, message: { role: 'user', content: text } })}\n`;
const logOf = (id) => `.git/session/subagents/agent-${id}.jsonl`;

// Sets the last change of a file back by minutes.
function age(path, minutes) {
  const moment = Date.now() / 1000 - minutes * 60;
  utimesSync(join(project.root, path), moment, moment);
}

// An agent of the session, with its brief, whose log stood still for the minutes given.
function agent(id, text, minutes, record = {}) {
  project.write(logOf(id), entry(text, project.root));
  project.write(`.git/session/subagents/agent-${id}.meta.json`, JSON.stringify({ description: 'work', ...record }));
  age(logOf(id), minutes);
}

function setUp(settings = { workflow: 'tickets' }) {
  project = new Project(settings).commit({ 'door.txt': 'shut\n' });
  project.write(SESSION, entry('Go on.', project.root));
  for (const one of ['one', 'two']) {
    project.git('worktree', 'add', '-q', '-b', one, `.worktrees/${one}`);
  }
}
const briefFor = (name, folder) => `You are ${name}. Work in ${join(project.root, folder)} alone.`;

// Starts a program in a folder of the project.
function start(folder, program, args, env = {}) {
  const child = spawn(program, args, { cwd: join(project.root, folder), env: { ...process.env, ...env } });
  started.push(child);
  return child;
}

// The exit code of a program that ends within the time given, or undefined while it runs on.
const endOf = (child, within = ENDS_WITHIN) =>
  Promise.race([new Promise((done) => child.once('close', done)), new Promise((done) => setTimeout(done, within).unref())]);

// Runs the watch until it ends, or until the time given is over, and gives its exit code, undefined while it watches on.
async function watch({ args = [], until = ENDS_WITHIN } = {}) {
  const child = start('.', process.execPath, [WATCH, ...args, join(project.root, SESSION)], { COENTRIFY_AGENT_LOOK: String(LOOK_SECONDS) });
  let output = '';
  child.stdout.on('data', (data) => (output += data));
  child.stderr.on('data', (data) => (output += data));
  const code = await endOf(child, until);
  return { code, output, child };
}

test('an agent whose log stands still while nothing of it plays is named, with its worktree, and the watch ends', async () => {
  setUp();
  agent('a1', briefFor('builder-1', '.worktrees/one'), 31);
  agent('a2', briefFor('builder-2', '.worktrees/two'), 4);
  const { code, output } = await watch();
  assert.equal(code, 1, output);
  assert.match(output, /builder-1 has stood still for 31 minutes/);
  assert.match(output, /\.worktrees\/one/);
  assert.doesNotMatch(output, /builder-2/);
});

test('a run that plays in the worktree keeps the watch going, and its end lets the agent be named', async () => {
  setUp();
  agent('a1', briefFor('builder-1', '.worktrees/one'), 31);
  const run = start('.worktrees/one', process.execPath, ['-e', BUSY]);
  const { code, output, child } = await watch({ until: LOOKS_ON });
  assert.equal(code, undefined, output);
  run.kill('SIGKILL');
  assert.equal(await endOf(child), 1);
});

test('a run that waits for its turn in Room, or in a queue the call names, keeps the watch going', async () => {
  setUp();
  agent('a1', briefFor('builder-1', '.worktrees/one'), 31);
  const room = start('.worktrees/one', process.execPath, [join(SCRIPTS, 'room.mjs'), '--', 'sleep', '60'], { COENTRIFY_ROOM: join(project.root, '.git/room') });
  const { code, output, child } = await watch({ until: LOOKS_ON });
  assert.equal(code, undefined, output);
  child.kill('SIGKILL');
  room.kill('SIGTERM');
  await new Promise((done) => room.once('exit', done));
  start('.worktrees/one', 'sleep', ['61']);
  const queued = await watch({ args: ['--queue', 'sleep 61'], until: LOOKS_ON });
  assert.equal(queued.code, undefined, queued.output);
});

test('a program that only stands there, such as a server or a wait, keeps nobody from being named', async () => {
  setUp();
  agent('a1', briefFor('builder-1', '.worktrees/one'), 31);
  start('.worktrees/one', 'sleep', ['60']);
  const { code, output } = await watch();
  assert.equal(code, 1, output);
  assert.match(output, /builder-1/);
});

test('an agent is named once for a standstill, and again only after its log moved and stood still anew', async () => {
  setUp();
  agent('a1', briefFor('builder-1', '.worktrees/one'), 31);
  assert.equal((await watch()).code, 1);
  const again = await watch({ until: LOOKS_ON });
  assert.equal(again.code, undefined, again.output);
  age(logOf('a1'), 25);
  assert.equal(await endOf(again.child), 1);
});

test('with nobody at work the watch ends by itself, and a finished agent is not at work', async () => {
  setUp();
  agent('a1', briefFor('builder-1', '.worktrees/one'), 31, { finished: true });
  const { code, output } = await watch();
  assert.equal(code, 0, output);
  assert.match(output, /nobody is at work/);
});

test('a builder that runs as a session of its own is watched by its log', async () => {
  setUp();
  project.write('.git/own.jsonl', entry('You are builder-4. Build the door.', join(project.root, '.worktrees/two')));
  age('.git/own.jsonl', 40);
  const { code, output } = await watch({ args: ['--log', join(project.root, '.git/own.jsonl')] });
  assert.equal(code, 1, output);
  assert.match(output, /builder-4 has stood still for 40 minutes/);
  assert.match(output, /\.worktrees\/two/);
});

test('an option the watch does not know refuses, and so does a call without a session', () => {
  setUp();
  for (const args of [['--lok', 'x', SESSION], [], ['.git/none.jsonl'], [SESSION, 'more']]) {
    const { status, output } = project.run('agent-watch.mjs', ...args);
    assert.equal(status, 2, `${args.join(' ')}: ${output}`);
    assert.match(output, /usage: agent-watch\.mjs/);
  }
});

test('the hook asks for the watch at a launch, once nobody watches, and for an agent with a role alone', async () => {
  setUp();
  agent('a1', briefFor('builder-1', '.worktrees/one'), 1);
  const launch = (input) => project.hook('agent-watch.mjs', JSON.stringify({ transcript_path: join(project.root, SESSION), tool_input: input }), '--hook');
  const builder = { description: 'builder-1', prompt: 'You are builder-1.' };
  const asked = launch(builder);
  assert.equal(asked.status, 0);
  assert.match(JSON.parse(asked.output).hookSpecificOutput.additionalContext, /in the background.*agent-watch\.mjs.*session\.jsonl/s);
  assert.equal(launch({ description: 'find the door', prompt: 'Where is the door?' }).output, '');
  assert.equal(launch({ ...builder, run_in_background: false }).output, '', 'a launch the conductor waited for');
  const { child } = await watch({ until: 1_500 });
  assert.equal(launch(builder).output, '', 'while a watch runs');
  child.kill('SIGKILL');
  await new Promise((done) => child.once('exit', done));
  assert.notEqual(launch(builder).output, '', 'once the watch is gone');
  project.write('coentrify.json', JSON.stringify({ workflow: 'simple' }));
  assert.equal(launch(builder).output, '');
});

test("what a Mac and a Linux system print on a process is read alike", () => {
  assert.equal(secondsOf('0:01.25'), 1.25);
  assert.equal(secondsOf('00:02:03'), 123);
  assert.equal(secondsOf('1-02:00:01'), 93_601);
  assert.deepEqual([...foldersIn('p12\nfcwd\nn/tmp/a b\np13\nfcwd\nn/tmp\n')], [[12, '/tmp/a b'], [13, '/tmp']]);
});

test('the watch leaves its note in the cache folder alone', async () => {
  setUp();
  agent('a1', briefFor('builder-1', '.worktrees/one'), 31);
  await watch();
  assert.deepEqual(readdirSync(join(project.root, 'node_modules/.cache/coentrify/agent-watch')), ['session.json']);
  assert.equal(project.git('status', '--porcelain', '--', 'docs', 'door.txt'), '');
});
