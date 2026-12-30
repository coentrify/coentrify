// What the checks on a project's docs share: a page is read whatever letters its file name holds.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
beforeEach(() => {
  project = new Project({ workflow: 'tickets' }).commit({ 'docs/index.md': '# Shop\n', 'docs/ideas/dump-café.md': '# Café\n\n- The cups are chipped on purpose\n', 'standards/behavior/work-names-its-standards.md': '# Work Names Its Standards\n\n| `component` | A UI component | [Accessible](../ui/accessible.md) |\n' });
});
afterEach(() => project.remove());

const FAULTS = {
  'anchor-check': { 'docs/café.md': '# Café\n\n- The door is [the front one](/nowhere).\n' },
  'cause-check': { 'docs/development/tickets/bug-12-café.md': '---\nid: BUG-12\n---\n\n# Café\n\n## Current Situation\n\n- The café is empty because the sign is late.\n' },
  'cleared-ideas-check': { 'docs/ideas/dump-café.md': '# Café\n' },
  'image-check': { 'docs/café.png': 'x'.repeat(400 * 1024) },
  'part-tree-check': { 'docs/café.md': '# Café\n\n## Part Tree\n\n- Counter\n' },
  'ticket-id-check': { 'src/café.ts': 'export const cups = 1;\n', '.git/COMMIT_EDITMSG': 'feat: open the café\n' },
  'work-tags': { 'docs/development/tickets/feat-3-café.md': '---\nid: FEAT-3\ntags: nobody-knows\n---\n\n# Café\n' },
  'writing-check': { 'docs/café.md': '# Café\n\nIt opens at night.\n' },
};
const ARGS = { 'ticket-id-check': ['.git/COMMIT_EDITMSG'], 'work-tags': ['--staged'] };

for (const [name, files] of Object.entries(FAULTS)) {
  test(`${name} reads a file with an accent in its name`, () => {
    const { status, output } = project.stage(files).run(`${name}.mjs`, ...(ARGS[name] ?? []));
    assert.equal(status, 1, output);
    assert.match(output, /caf|cups/i);
  });
}

test('next work reads a ticket with an accent in its name', () => {
  project.stage({ 'docs/development/tickets/feat-3-café.md': '---\nid: FEAT-3\ngo: 2026-10-25#1405\n---\n\n# Open The Café\n' });
  assert.match(project.run('next-work.mjs').output, /FEAT-3/);
});
