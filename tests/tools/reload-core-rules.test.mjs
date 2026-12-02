// The cases of the Reload Core Rules spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const INDEX = '# Overview\n\n## Core Rules\n\n- [One](behavior/one.md)\n- [Two](behavior/two.md)\n- [Three](docs/three.md)\n\n## Modules\n\n- [Behavior](behavior/overview.md)\n';
const RULES = {
  'standards/behavior/one.md': '# One\n\nThe first rule.\n',
  'standards/behavior/two.md': '# Two\n\nThe second rule.\n',
  'standards/docs/three.md': '# Three\n\nThe third rule.\n',
  'standards/behavior/overview.md': '# Behavior\n',
};

let project;
afterEach(() => project?.remove());

test('with an index that links three Core Rules, the hook prints all three in order', () => {
  project = new Project().stage({ 'standards/overview.md': INDEX, ...RULES });
  const result = project.run('reload-core-rules.mjs');
  assert.equal(result.status, 0);
  assert.match(result.output, /# One[\s\S]*# Two[\s\S]*# Three/);
  assert.doesNotMatch(result.output, /# Behavior/);
});

test('with one of three linked Core Rules missing on disk, the hook prints the other two', () => {
  const { 'standards/behavior/two.md': gone, ...rest } = RULES;
  project = new Project().stage({ 'standards/overview.md': INDEX, ...rest });
  const result = project.run('reload-core-rules.mjs');
  assert.equal(result.status, 0);
  assert.match(result.output, /# One[\s\S]*# Three/);
  assert.doesNotMatch(result.output, /# Two/);
});

test('without an index, the hook prints nothing and exits 0', () => {
  project = new Project();
  const result = project.run('reload-core-rules.mjs');
  assert.equal(result.status, 0);
  assert.equal(result.output, '');
});
