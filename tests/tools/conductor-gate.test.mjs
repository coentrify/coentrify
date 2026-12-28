// The cases of the Conductor Gate spec, run against the base script as a Claude Code PreToolUse hook.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { MATCHER } from '../../tools/scripts/conductor-gate.mjs';
import { Project } from './project.mjs';

let project;
const start = (settings = {}) => new Project({ workflow: 'tickets', folders: { docs: 'docs', standards: 'standards' }, ...settings }).commit({ 'src/header.css': 'a\n' });
beforeEach(() => {
  project = start();
});
afterEach(() => project.remove());

const edit = (path, { cwd = project.root, tool = 'Edit', ...more } = {}) =>
  project.hook('conductor-gate.mjs', JSON.stringify({ tool_name: tool, cwd, tool_input: { [tool === 'NotebookEdit' ? 'notebook_path' : 'file_path']: path }, ...more }));

test('an edit of the product in the main checkout on the trunk refuses, naming the file, the rule and the way on', () => {
  const result = edit(join(project.root, 'src/header.css'));
  assert.equal(result.status, 2);
  assert.match(result.output, /src\/header\.css.*The Conductor.*ticket.*builder/s);
  assert.equal(edit('src/new.css', { tool: 'Write' }).status, 2);
  assert.equal(edit(join(project.root, 'src/a.ipynb'), { tool: 'NotebookEdit' }).status, 2);
});

test('the docs, the standards, the settings and a file outside the project pass', () => {
  for (const path of ['docs/development/tickets/feat-1.md', 'standards/behavior/a.md', '.claude/settings.json', '.husky/pre-commit', 'coentrify.json', 'CLAUDE.md', 'package.json']) {
    assert.equal(edit(join(project.root, path)).status, 0, path);
  }
  assert.equal(edit('/somewhere/else/notes.txt').status, 0);
});

test('a file git ignores passes', () => {
  project.commit({ '.gitignore': 'scratch/\n' });
  assert.equal(edit(join(project.root, 'scratch/try.mjs')).status, 0);
});

test('a worktree and a branch pass, and a subagent does', () => {
  project.git('worktree', 'add', '-q', 'tree', '-b', 'story-1');
  assert.equal(edit(join(project.root, 'tree/src/header.css')).status, 0, 'a file of a worktree');
  assert.equal(edit(join(project.root, 'src/header.css'), { cwd: join(project.root, 'tree') }).status, 2, 'the main checkout, reached from a worktree');
  assert.equal(edit(join(project.root, 'src/header.css'), { agent_id: 'a1' }).status, 0);
  project.git('switch', '-q', '-c', 'update');
  assert.equal(edit(join(project.root, 'src/header.css')).status, 0, 'a branch');
  project.git('worktree', 'add', '-q', 'landing', 'main');
  assert.equal(edit(join(project.root, 'landing/src/header.css')).status, 0, 'a worktree that holds the trunk');
});

test('the trunk is the one the project names, and another workflow passes', () => {
  project.remove();
  project = start({ trunk: 'dev' });
  assert.equal(edit(join(project.root, 'src/header.css')).status, 0);
  project.git('branch', '-m', 'dev');
  assert.equal(edit(join(project.root, 'src/header.css')).status, 2);
  project.remove();
  project = start({ workflow: 'simple' });
  assert.equal(edit(join(project.root, 'src/header.css')).status, 0);
});

test('the matcher takes every file tool that writes, and no other tool', () => {
  const matcher = new RegExp(`^(?:${MATCHER})$`);
  assert.ok(['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].every((tool) => matcher.test(tool)));
  assert.ok(['Read', 'Bash', 'Grep'].every((tool) => !matcher.test(tool)));
});
