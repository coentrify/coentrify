// The cases of the Trunk Guard spec, run against the base script as git's own hooks.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Project } from './project.mjs';

const GUARD = fileURLToPath(new URL('../../tools/scripts/trunk-guard.mjs', import.meta.url));
const SIDE = '.worktrees/side';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

// A project whose main checkout runs the guard, with a branch of its own in a worktree and a free one beside it.
function setUp(settings) {
  project = new Project(settings);
  project.commit({ 'door.txt': 'shut\n', '.gitignore': '.worktrees\nhooks\n' });
  for (const hook of ['post-checkout', 'pre-rebase']) {
    project.write(`hooks/${hook}`, `#!/bin/sh\nexec "${process.execPath}" "${GUARD}" ${hook} "$@"\n`);
    chmodSync(join(project.root, `hooks/${hook}`), 0o755);
  }
  project.git('branch', 'free');
  project.git('config', 'core.hooksPath', join(project.root, 'hooks'));
  project.git('worktree', 'add', '-q', '-b', 'side', SIDE);
}
function sh(command, folder = '.', env = {}) {
  const { status, stdout, stderr } = spawnSync('sh', ['-c', command], { cwd: join(project.root, folder), encoding: 'utf8', env: { ...process.env, ...env } });
  return { status, output: `${stdout}${stderr}` };
}
const branchOf = (folder) => sh('git rev-parse --abbrev-ref HEAD', folder).output.trim();

test('a script that switches the main checkout is taken back to the trunk, and hears that it failed', () => {
  setUp();
  project.write('door.txt', 'painted\n');
  const { status, output } = sh('git checkout -q free && echo went on');
  assert.notEqual(status, 0);
  assert.doesNotMatch(output, /went on/);
  assert.match(output, /the main checkout stays on main, and is back on it/);
  assert.match(output, /git worktree add <folder> free/);
  assert.equal(branchOf('.'), 'main');
  assert.equal(readFileSync(join(project.root, 'door.txt'), 'utf8'), 'painted\n', 'an open change stays');
});

test('a new branch, a detached commit and git switch are taken back too, and the new branch stands', () => {
  setUp();
  for (const command of ['git checkout -q -b fresh', 'git checkout -q --detach', 'git switch -q free']) {
    assert.notEqual(sh(command).status, 0, command);
    assert.equal(branchOf('.'), 'main', command);
  }
  assert.equal(sh('git rev-parse --verify -q fresh').status, 0);
});

test('a worktree switches, rebases and is made as it likes', () => {
  setUp();
  for (const command of ['git checkout -q -b other', 'git rebase main', 'git rebase main side', 'git checkout -q --detach']) {
    const { status, output } = sh(command, SIDE);
    assert.equal(status, 0, `${command}: ${output}`);
    assert.doesNotMatch(output, /trunk guard/);
  }
  project.commit({ 'roof.txt': 'red\n' });
  const behind = sh('git rebase main other', SIDE);
  assert.equal(behind.status, 0, behind.output);
  const made = sh('git worktree add -q .worktrees/two free');
  assert.equal(made.status, 0, made.output);
  assert.equal(branchOf('.worktrees/two'), 'free');
  assert.equal(branchOf('.'), 'main');
});

test('a rebase of another branch in the main checkout refuses before it moves anything', () => {
  setUp();
  const rebases = (state) => {
    const { status, output } = sh('git rebase main free');
    const log = sh('git log -3 -g --format=%gs HEAD').output;
    assert.equal(branchOf('.'), 'main', `${state}: ${output}${log}`);
    assert.match(output, /trunk guard/, state);
    return { status, output };
  };
  rebases('a branch that stands where the trunk stands');
  project.commit({ 'roof.txt': 'red\n' });
  const behind = rebases('a branch behind the trunk');
  assert.notEqual(behind.status, 0);
  assert.match(behind.output, /free is rebased in a worktree of its own/);
  sh('git checkout -q free && git rebase -q main', SIDE);
  writeFileSync(join(project.root, SIDE, 'window.txt'), 'open\n');
  assert.equal(sh('git add window.txt && git commit -q -m window && git checkout -q side', SIDE).status, 0);
  rebases('a branch ahead of the trunk');
});

test("the trunk's own rebase onto its upstream runs through, with and without a commit of its own", () => {
  setUp();
  sh('git checkout -q -b upstream', SIDE);
  writeFileSync(join(project.root, SIDE, 'window.txt'), 'open\n');
  assert.equal(sh('git add window.txt && git commit -q -m window', SIDE).status, 0);
  for (const backend of ['--merge', '--apply']) {
    const forward = sh(`git rebase ${backend} upstream`);
    assert.equal(forward.status, 0, forward.output);
    assert.equal(branchOf('.'), 'main');
    assert.ok(existsSync(join(project.root, 'window.txt')));
    sh('git reset -q --hard HEAD~1');
    project.commit({ [`roof${backend}.txt`]: 'red\n' });
    const own = sh(`git rebase ${backend} upstream`);
    assert.equal(own.status, 0, own.output);
    assert.equal(branchOf('.'), 'main');
    assert.ok(existsSync(join(project.root, `roof${backend}.txt`)) && existsSync(join(project.root, 'window.txt')));
    sh('git reset -q --hard HEAD~2');
  }
});

test('a switch meant that way goes through under its variable, and the way back asks nothing', () => {
  setUp();
  assert.equal(sh('git checkout -q free', '.', { COENTRIFY_OFF_TRUNK: '1' }).status, 0);
  assert.equal(branchOf('.'), 'free');
  const back = sh('git checkout -q main');
  assert.equal(back.status, 0, back.output);
  assert.equal(branchOf('.'), 'main');
});

test('a checkout that stands off the trunk already is left alone, and so is a checkout of a file', () => {
  setUp();
  sh('git checkout -q free', '.', { COENTRIFY_OFF_TRUNK: '1' });
  assert.equal(sh('git checkout -q -b third').status, 0);
  assert.equal(branchOf('.'), 'third');
  sh('git checkout -q main');
  project.write('door.txt', 'painted\n');
  const file = sh('git checkout -q -- door.txt');
  assert.equal(file.status, 0, file.output);
  assert.equal(readFileSync(join(project.root, 'door.txt'), 'utf8'), 'shut\n');
});

test('the trunk is the one coentrify.json names', () => {
  setUp({ trunk: 'free' });
  assert.equal(sh('git checkout -q free').status, 0);
  assert.notEqual(sh('git checkout -q main').status, 0);
  assert.equal(branchOf('.'), 'free');
});
