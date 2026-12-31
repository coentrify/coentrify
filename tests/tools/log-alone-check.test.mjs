// The cases of the Log Alone Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => project?.remove());

const ENTRY = { 'docs/records/log/2026-12-20.md': '# 2026-12-20 - DEV day 3\n\n## 14:02\n\n- the hall gets a door\n' };
const check = (subject) => project.message('log-alone-check.mjs', `${subject}\n`);

test('a commit of a log page alone refuses, naming the page, the standard and the fix', () => {
  project = new Project({ records: ['log', 'activity'] }).commit({}).stage(ENTRY);
  const result = check('docs(log): the request of the day');
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/records\/log\/2026-12-20\.md/);
  assert.match(result.output, /A Turn's Records Land Together/);
  assert.match(result.output, /commit it with the turn's next record or change/);
  assert.match(result.output, /A brief or a ticket in a worktree can cite the entry while it stays open/);
});

test('a commit of two log pages alone refuses, and so does one that deletes a log page alone', () => {
  project = new Project().commit({}).stage({ ...ENTRY, 'docs/records/log/2026-12-19.md': '# 2026-12-19\n' });
  assert.equal(check('docs(log): two days').status, 1);
  project.git('commit', '-q', '-m', 'older state', '--no-verify');
  project.git('rm', '-q', 'docs/records/log/2026-12-19.md');
  assert.equal(check('docs(log): drop a day').status, 1);
});

test('a log page committed with another record or a change passes', () => {
  project = new Project().commit({}).stage({ ...ENTRY, 'docs/records/activity/2026-12-20.md': '# 2026-12-20\n' });
  assert.equal(check('docs(records): the turn').status, 0);
  project.remove();
  project = new Project().commit({}).stage({ ...ENTRY, 'src/door.ts': 'export const open = true;\n' });
  assert.equal(check('feat(door): the hall gets a door').status, 0);
});

test('a commit with no log page, and one that stages nothing, pass', () => {
  project = new Project().commit({}).stage({ 'readme.md': '# Readme\n' });
  assert.equal(check('docs: the readme').status, 0);
  project.git('commit', '-q', '-m', 'older state', '--no-verify');
  assert.equal(check('chore: nothing').status, 0);
});

test('a merge passes, by its subject and by a merge in progress', () => {
  project = new Project().commit({}).stage(ENTRY);
  assert.equal(check("Merge branch 'side'").status, 0);
  project.git('commit', '-q', '-m', 'older state', '--no-verify');
  project.git('checkout', '-q', '-b', 'side');
  project.commit({ 'docs/records/log/2026-12-21.md': '# 2026-12-21\n' });
  project.git('checkout', '-q', 'main');
  project.commit({ 'readme.md': '# Readme\n' });
  project.git('merge', '-q', '--no-commit', '--no-ff', 'side');
  assert.equal(check('docs(records): the merge').status, 0);
});

test('a project whose records list holds no activity log passes a commit of the log alone', () => {
  project = new Project({ records: ['log', 'changelog'] }).commit({}).stage(ENTRY);
  assert.equal(check('docs(log): the day closes').status, 0);
});

test('a log under the docs folder coentrify.json names refuses alone', () => {
  project = new Project({ folders: { docs: 'wiki' } }).commit({}).stage({ 'wiki/records/log/2026-12-20.md': '# 2026-12-20\n' });
  assert.equal(check('docs(log): the request').status, 1);
});
