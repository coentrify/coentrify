// The cases of the Reload Core Rules spec, run against the base script.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

test('a short index prints every Core Rule with no list of paths', () => {
  project = new Project().stage({ 'standards/overview.md': INDEX, ...RULES });
  assert.doesNotMatch(project.run('reload-core-rules.mjs').output, /not printed here/);
});

test("coentrify's own Core Rules stay under the cap, each printed whole or named by its path", () => {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const index = readFileSync(join(root, 'standards/overview.md'), 'utf8');
  const core = index.slice(index.indexOf('## Core Rules'), index.indexOf('## Modules'));
  const paths = [...core.matchAll(/\]\(([^)]+\.md)\)/g)].map((link) => `standards/${link[1]}`);
  const files = Object.fromEntries(paths.map((path) => [path, readFileSync(join(root, path), 'utf8')]));
  project = new Project().stage({ 'standards/overview.md': index, ...files });
  const result = project.run('reload-core-rules.mjs');
  assert.equal(result.status, 0);
  assert.ok(result.output.length <= 10_000, `${result.output.length} characters`);
  for (const path of paths) {
    const printed = result.output.includes(files[path].trimEnd());
    const named = result.output.includes(`- ${path}\n`);
    assert.ok(printed !== named, `${path} is ${printed ? 'printed and named' : 'neither printed nor named'}`);
  }
});

test('a Core Rule past the cap is named by its path, never printed cut', () => {
  const big = `# Big\n\n${'A long rule. '.repeat(1_000)}\n`;
  project = new Project().stage({
    'standards/overview.md': '# Overview\n\n## Core Rules\n\n- [Big](behavior/big.md)\n- [One](behavior/one.md)\n',
    'standards/behavior/big.md': big,
    'standards/behavior/one.md': '# One\n\nThe first rule.\n',
  });
  const result = project.run('reload-core-rules.mjs');
  assert.ok(result.output.length <= 10_000);
  assert.doesNotMatch(result.output, /# Big/);
  assert.match(result.output, /- standards\/behavior\/big\.md\n- standards\/behavior\/one\.md\n/);
});

test('the plan is printed before the first rule, and named first where it is past the cap', () => {
  const plan = 'docs/development/plan.md';
  project = new Project().stage({ 'standards/overview.md': INDEX, ...RULES, [plan]: '# Plan\n\n## What Does Not Start\n\n- No new feature\n' });
  assert.match(project.run('reload-core-rules.mjs').output, /^# Plan[\s\S]*No new feature[\s\S]*# One/);
  project.write(plan, `# Plan\n\n${'x'.repeat(10_000)}\n`);
  assert.match(project.run('reload-core-rules.mjs').output, /not printed here[\s\S]*- docs\/development\/plan\.md\n- standards\/behavior\/one\.md/);
});
