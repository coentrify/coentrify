// The cases of the Update Watch spec, run against the base script as a Claude Code Stop hook, with a fake npm.
import assert from 'node:assert/strict';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const HOUR = 60 * 60 * 1000;

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

// A project at a version, with coentrify installed at a version, and a fake npm that logs each call and answers
// the latest version given, or fails as offline where none is given.
function setUp({ version = '1.0.0', installed = '1.0.0', update = 'automatic' } = {}) {
  project = new Project({ version, update });
  project.write('node_modules/coentrify/package.json', JSON.stringify({ name: 'coentrify', version: installed }));
  project.write('bin/npm', '#!/bin/sh\necho "$@" >> "$NPM_LOG"\nif [ -n "$FAKE_LATEST" ]; then echo "$FAKE_LATEST"; else exit 1; fi\n');
  chmodSync(join(project.root, 'bin/npm'), 0o755);
  return project;
}

const calls = () => (existsSync(join(project.root, 'npm.log')) ? readFileSync(join(project.root, 'npm.log'), 'utf8').trim().split('\n') : []);

function stop(latest, { folder = '.', active = false, ...input } = {}) {
  const variables = { PATH: `${join(project.root, 'bin')}:${process.env.PATH}`, NPM_LOG: join(project.root, 'npm.log'), FAKE_LATEST: latest };
  return project.withinIn(folder, variables, 'update-watch.mjs', JSON.stringify({ stop_hook_active: active, ...input }));
}

test('the lookup goes past npm\'s cache, and npm is asked once within the hour', () => {
  setUp();
  assert.equal(stop('1.0.0').status, 0);
  assert.equal(stop('1.0.0').status, 0);
  assert.deepEqual(calls(), ['view coentrify version --prefer-online']);
});

test('a lookup older than an hour asks npm again', () => {
  setUp();
  writeFileSync(join(project.root, '.git/coentrify-latest'), JSON.stringify({ version: '1.0.0', at: Date.now() - 2 * HOUR }));
  assert.equal(stop('1.0.0').status, 0);
  assert.equal(calls().length, 1);
});

test('a newer version on npm refuses once, naming the raise to it past the cache, and is not named again', () => {
  setUp();
  const first = stop('1.2.0');
  assert.equal(first.status, 2);
  assert.match(first.output, /coentrify 1\.2\.0 is out, and the project is at 1\.0\.0/);
  assert.ok(first.output.includes('npm install --save-dev coentrify@1.2.0 --prefer-online'), first.output);
  assert.equal(readFileSync(join(project.root, '.git/coentrify-announced'), 'utf8').trim(), '1.2.0');
  assert.equal(stop('1.2.0').status, 0);
});

test('a version the session check named already is not named by the watch', () => {
  setUp();
  writeFileSync(join(project.root, '.git/coentrify-announced'), '1.2.0\n');
  assert.equal(stop('1.2.0').status, 0);
});

test('an installed coentrify newer than the project refuses with no raise', () => {
  setUp({ installed: '1.1.0' });
  const result = stop('1.1.0');
  assert.equal(result.status, 2);
  assert.match(result.output, /coentrify 1\.1\.0 is out/);
  assert.match(result.output, /with no raise/);
  assert.doesNotMatch(result.output, /npm install/);
});

test('review, offline and a turn a stop hook refused pass silently', () => {
  setUp({ update: 'review' });
  assert.deepEqual([stop('1.2.0').status, stop('1.2.0').output], [0, '']);
  project.remove();
  setUp();
  assert.deepEqual([stop('').status, stop('').output], [0, '']);
  project.remove();
  setUp();
  assert.deepEqual([stop('1.2.0', { active: true }).status, stop('1.2.0', { active: true }).output], [0, '']);
});

test('a worktree passes silently, and asks npm nothing', () => {
  setUp();
  project.commit({});
  project.git('worktree', 'add', '-q', 'tree', '-b', 'work');
  const result = stop('1.2.0', { folder: 'tree' });
  assert.deepEqual([result.status, result.output], [0, '']);
  assert.deepEqual(calls(), []);
});

test('a conductor in a worktree hears of the version once, known by the builder it started', () => {
  setUp();
  project.write('.gitignore', 'node_modules\nbin\nnpm.log\n').commit({ 'coentrify.json': JSON.stringify({ version: '1.0.0', workflow: 'tickets' }) });
  project.git('worktree', 'add', '-q', 'tree');
  project.write('tree/node_modules/coentrify/package.json', JSON.stringify({ name: 'coentrify', version: '1.0.0' }));
  const inTree = { folder: 'tree', transcript_path: join(project.root, '.git/session.jsonl') };
  project.write('.git/session/subagents/agent-a.meta.json', JSON.stringify({ description: 'tester-1 for builder-1' }));
  assert.deepEqual([stop('1.2.0', inTree).status, calls().length], [0, 0], 'a tester alone makes no conductor');
  project.write('.git/session/subagents/agent-b.meta.json', JSON.stringify({ description: 'builder-1 on the bell' }));
  assert.equal(stop('1.2.0', { ...inTree, agent_id: 'b' }).status, 0, 'inside the agent itself');
  assert.equal(stop('1.2.0', inTree).status, 2);
  assert.equal(stop('1.2.0', inTree).status, 0);
});
