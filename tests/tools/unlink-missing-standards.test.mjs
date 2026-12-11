// The folder the unlink script reads, run against the base script.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const PAGE = '# Lamp\n\nLit by [Bulbs](bulbs.md).\n';

let project;
afterEach(() => project?.remove());

test('with no folder given, the script reads the standards folder coentrify.json names', () => {
  project = new Project({ folders: { standards: 'docs/standards' } }).commit({ 'docs/standards/ui/lamp.md': PAGE });
  const result = project.run('unlink-missing-standards.mjs');
  assert.equal(result.status, 0, result.output);
  assert.match(readFileSync(join(project.root, 'docs/standards/ui/lamp.md'), 'utf8'), /Lit by Bulbs\./);
});

test('a folder given wins over coentrify.json', () => {
  project = new Project({ folders: { standards: 'docs/standards' } }).commit({ 'rules/ui/lamp.md': PAGE });
  assert.equal(project.run('unlink-missing-standards.mjs', 'rules').status, 0);
  assert.match(readFileSync(join(project.root, 'rules/ui/lamp.md'), 'utf8'), /Lit by Bulbs\./);
});

test('with no standards folder named, the script reads standards', () => {
  project = new Project().commit({ 'standards/ui/lamp.md': PAGE });
  assert.equal(project.run('unlink-missing-standards.mjs').status, 0);
  assert.match(readFileSync(join(project.root, 'standards/ui/lamp.md'), 'utf8'), /Lit by Bulbs\./);
});
