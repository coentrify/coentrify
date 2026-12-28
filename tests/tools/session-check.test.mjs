// The session check prints the name to set when the project adopts Name The Session After Its Project.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, test } from 'node:test';

const BIN = fileURLToPath(new URL('../../npm/bin/coentrify.js', import.meta.url));
const ADOPTED = { modules: { behavior: { 'name-the-session-after-its-project': 'tracked' } } };

let root;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'coentrify-session-'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function check(config, at) {
  writeFileSync(join(root, 'coentrify.json'), JSON.stringify(config));
  const result = spawnSync(process.execPath, [BIN, 'check', '--at', at], { cwd: root, encoding: 'utf8', env: { ...process.env, TZ: 'UTC' } });
  assert.equal(result.status, 0);
  return result.stdout.trim().split('\n').at(-1);
}

test('the last line names the session with the month in three lower-case letters', () => {
  assert.match(check(ADOPTED, '2026-12-07T13:00'), /^Name this session: <project> - dec 7, /);
});

test('the day turns at 04:00, so 03:59 names the day before', () => {
  assert.match(check(ADOPTED, '2026-12-07T03:59'), /^Name this session: <project> - dec 6, /);
  assert.match(check(ADOPTED, '2026-12-07T04:00'), /^Name this session: <project> - dec 7, /);
});

test('a project without the standard gets no name line', () => {
  assert.doesNotMatch(check({ modules: { behavior: {} } }, '2026-12-07T13:00'), /Name this session/);
});

// The whole output of a check run with coentrify installed at a version, and npm's latest given.
function checkInstalled(config, installed, latest) {
  mkdirSync(join(root, 'node_modules', 'coentrify'), { recursive: true });
  writeFileSync(join(root, 'node_modules', 'coentrify', 'package.json'), JSON.stringify({ name: 'coentrify', version: installed }));
  writeFileSync(join(root, 'coentrify.json'), JSON.stringify(config));
  const result = spawnSync(process.execPath, [BIN, 'check', '--latest', latest], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0);
  return result.stdout;
}

test('with update on automatic, a newer version on npm names the raise to it past the cache, with no other go', () => {
  const output = checkInstalled({ version: '0.7.0' }, '0.7.0', '0.7.5');
  assert.match(output, /0\.7\.5 is out, and the project and the installed coentrify are at 0\.7\.0/);
  assert.match(output, /no other go\. Next step: raise coentrify with npm install --save-dev coentrify@0\.7\.5 --prefer-online/);
});

test('with update on review, a newer version on npm waits for the go', () => {
  assert.match(checkInstalled({ version: '0.7.0', update: 'review' }, '0.7.0', '0.7.5'), /waits for their go\. Next step: ask for it, then raise coentrify/);
});

test('a project at the latest version hears nothing of npm', () => {
  assert.doesNotMatch(checkInstalled({ version: '0.7.5' }, '0.7.5', '0.7.5'), /coentrify:/);
});

const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });

test('in git, a newer version on npm is named once, and the next newer one again', () => {
  git('init', '-q');
  assert.match(checkInstalled({ version: '0.7.0' }, '0.7.0', '0.7.5'), /0\.7\.5 is out/);
  assert.doesNotMatch(checkInstalled({ version: '0.7.0' }, '0.7.0', '0.7.5'), /coentrify:|Next step/);
  assert.match(checkInstalled({ version: '0.7.0' }, '0.7.0', '0.7.6'), /0\.7\.6 is out/);
});

test('in git, an installed coentrify ahead of the project is named once', () => {
  git('init', '-q');
  mkdirSync(join(root, 'node_modules', 'coentrify', 'src', 'changelog'), { recursive: true });
  assert.match(checkInstalled({ version: '0.7.0' }, '0.7.5', '0.7.5'), /coentrify\.json is at 0\.7\.0, and the installed coentrify is 0\.7\.5/);
  assert.doesNotMatch(checkInstalled({ version: '0.7.0' }, '0.7.5', '0.7.5'), /coentrify:|Next step/);
});

test('outside git, every check names a newer version', () => {
  assert.match(checkInstalled({ version: '0.7.0' }, '0.7.0', '0.7.5'), /0\.7\.5 is out/);
  assert.match(checkInstalled({ version: '0.7.0' }, '0.7.0', '0.7.5'), /0\.7\.5 is out/);
});

// The role line: the line before the session's name, or the last line without one.
function roleIn(cwd, config) {
  writeFileSync(join(root, 'coentrify.json'), JSON.stringify(config));
  const result = spawnSync(process.execPath, [BIN, 'check', '--latest', '0.0.0'], { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0);
  return result.stdout.trim().split('\n').at(-1);
}

test('on the tickets workflow, the main checkout is the conductor', () => {
  git('init', '-q');
  assert.match(roleIn(root, { workflow: 'tickets' }), /main checkout, so it is the conductor.*the-conductor\.md.*work-workflow\.md$/);
});

test('on the tickets workflow, another worktree is a builder or a healer', () => {
  git('init', '-q');
  git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '--allow-empty', '-m', 'start');
  git('worktree', 'add', '-q', join(root, 'tree'));
  writeFileSync(join(root, 'tree', 'coentrify.json'), JSON.stringify({ workflow: 'tickets' }));
  assert.match(roleIn(join(root, 'tree'), { workflow: 'tickets' }), /worktree, so it is a builder or a healer.*the-builder\.md.*building-a-ticket\.md$/);
});

test('a role page the project keeps in its standards folder is named there, and one it lacks from the package', () => {
  git('init', '-q');
  mkdirSync(join(root, 'rules', 'tickets-workflow'), { recursive: true });
  writeFileSync(join(root, 'rules', 'tickets-workflow', 'the-conductor.md'), '# The Conductor\n');
  const line = roleIn(root, { workflow: 'tickets', folders: { standards: 'rules' } });
  assert.match(line, /The Conductor, rules\/tickets-workflow\/the-conductor\.md, and the Work Workflow, node_modules\/coentrify\/src\/standards\/tickets-workflow\/work-workflow\.md$/);
});

test('on the flow, the main checkout is the conductor and reads The Flow', () => {
  git('init', '-q');
  assert.match(roleIn(root, { workflow: 'flow' }), /main checkout, so it is the conductor.*the-conductor\.md, and The Flow, .*flow\/the-flow\.md$/);
});

test('off the tickets workflow, the session reads the simple workflow', () => {
  assert.match(roleIn(root, { workflow: 'simple' }), /simple workflow.*simple-workflow\/overview\.md$/);
});
