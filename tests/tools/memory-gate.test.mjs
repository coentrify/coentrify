// The cases of the Memory Gate spec, run against the base script as a Claude Code PreToolUse hook.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { MATCHER } from '../../tools/scripts/memory-gate.mjs';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

function write(tool, input) {
  project = new Project();
  return project.hook('memory-gate.mjs', JSON.stringify({ tool_name: tool, tool_input: input }));
}

test('a write into a memory folder of Claude Code refuses, naming the rule and the repository', () => {
  const result = write('Write', { file_path: '/home/lamp/.claude/projects/-home-lamp-app/memory/feedback.md', content: 'x' });
  assert.equal(result.status, 2);
  assert.match(result.output, /General Working Rules, The Repository Holds The Project's Knowledge.*into the repository.*by healing/s);
});

test('an edit of the folder index, a notebook in it and a Windows path refuse', () => {
  assert.equal(write('Edit', { file_path: '/root/.claude/projects/p/memory/MEMORY.md' }).status, 2);
  assert.equal(write('NotebookEdit', { notebook_path: '/root/.claude/projects/p/memory/n.ipynb' }).status, 2);
  assert.equal(write('Write', { file_path: 'C:\\Users\\lamp\\.claude\\projects\\p\\memory\\a.md' }).status, 2);
});

test("a project's own files, a transcript and a memory folder elsewhere pass", () => {
  assert.equal(write('Write', { file_path: '/home/lamp/app/standards/behavior/memory.md' }).status, 0);
  assert.equal(write('Write', { file_path: '/home/lamp/.claude/projects/p/session.jsonl' }).status, 0);
  assert.equal(write('Write', { file_path: '/home/lamp/app/memory/notes.md' }).status, 0);
  assert.equal(write('Write', { file_path: '/home/lamp/.claude/projects/p/memoryless/a.md' }).status, 0);
});

test('the matcher takes every file tool that writes, and no other tool', () => {
  const matcher = new RegExp(`^(?:${MATCHER})$`);
  for (const tool of ['Write', 'Edit', 'MultiEdit', 'NotebookEdit']) {
    assert.ok(matcher.test(tool), tool);
  }
  for (const tool of ['Read', 'Bash', 'Grep', 'WebFetch']) {
    assert.ok(!matcher.test(tool), tool);
  }
});
