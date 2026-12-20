// The cases of the Push Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
let remote;
afterEach(() => {
  project?.remove();
  rmSync(remote, { recursive: true, force: true });
});

// A project on main, pushed to a remote of its own, with push on automatic unless set otherwise.
function pushed(settings = { push: 'automatic' }) {
  remote = mkdtempSync(join(tmpdir(), 'coentrify-remote-'));
  project = new Project(settings).commit({ 'readme.md': '# Readme\n' });
  project.git('init', '-q', '--bare', remote);
  project.git('remote', 'add', 'origin', remote);
  project.git('push', '-q', '-u', 'origin', 'main');
  return project;
}

const stop = (active = false) => project.hook('push-check.mjs', JSON.stringify({ stop_hook_active: active })).status;

test('with main level with its upstream, the end of a turn passes', () => {
  pushed();
  assert.equal(stop(), 0);
});

test('with main a commit ahead, the end of a turn refuses once, and the next end passes', () => {
  pushed().commit({ 'a.md': '# A\n' });
  assert.equal(stop(), 2);
  assert.equal(stop(true), 0);
});

test('in a linked worktree, on another branch, or without an upstream, the end of a turn passes', () => {
  pushed().commit({ 'a.md': '# A\n' });
  project.git('worktree', 'add', '-q', '-b', 'side', join(project.root, '.side'));
  const linked = project.root;
  project.root = join(linked, '.side');
  assert.equal(stop(), 0);
  project.root = linked;
  project.git('checkout', '-q', '-b', 'other');
  assert.equal(stop(), 0);
  project.git('checkout', '-q', 'main');
  project.git('branch', '--unset-upstream');
  assert.equal(stop(), 0);
});

test("run from the main checkout, a linked worktree in the input's cwd passes, and a folder of the main checkout refuses", () => {
  pushed().commit({ 'docs/a.md': '# A\n' });
  project.git('worktree', 'add', '-q', '-b', 'side', join(project.root, '.side'));
  const from = (cwd) => project.hook('push-check.mjs', JSON.stringify({ stop_hook_active: false, cwd })).status;
  assert.equal(from(join(project.root, '.side')), 0);
  assert.equal(from(join(project.root, 'docs')), 2);
});

test('with push on review, or left out at manual agency, the end of a turn passes', () => {
  pushed({ push: 'review' }).commit({ 'a.md': '# A\n' });
  assert.equal(stop(), 0);
  project.remove();
  rmSync(remote, { recursive: true, force: true });
  pushed({ agency: 'manual' }).commit({ 'a.md': '# A\n' });
  assert.equal(stop(), 0);
});

test('with push left out at guided agency, a main ahead refuses', () => {
  pushed({ agency: 'guided' }).commit({ 'a.md': '# A\n' });
  assert.equal(stop(), 2);
});

test('with push left out at streamer agency, a main ahead refuses', () => {
  pushed({ agency: 'streamer' }).commit({ 'a.md': '# A\n' });
  assert.equal(stop(), 2);
});

test('with trunk set to dev, a dev ahead refuses and names dev, and a main ahead passes', () => {
  pushed({ push: 'automatic', trunk: 'dev' });
  project.git('checkout', '-q', '-b', 'dev');
  project.git('push', '-q', '-u', 'origin', 'dev');
  project.commit({ 'a.md': '# A\n' });
  const refused = project.hook('push-check.mjs', JSON.stringify({ stop_hook_active: false }));
  assert.equal(refused.status, 2);
  assert.match(refused.output, /Push dev /);
  project.git('checkout', '-q', 'main');
  project.commit({ 'b.md': '# B\n' });
  assert.equal(stop(), 0);
});
