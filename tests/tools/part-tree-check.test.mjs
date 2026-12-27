// The cases of the Part Tree Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const TICKET = 'docs/development/tickets/feat-1-three-clocks.md';
const OAK = '[Oak](../../design/oak.md)';
const WHOLE = `- Clock
  - Case - stands: ${OAK}
  - Dial
    - Enamel - base: FEAT-12
    - Numerals
      - Lettering - open: does the town write in one hand or in two?`;

let project;
beforeEach(() => {
  project = new Project().commit({ 'docs/design/oak.md': '# Oak\n' });
});
afterEach(() => project.remove());

const page = (tree) => `# Three Clocks\n\n## Solution\n\n### Part Tree\n\n${tree}\n\n### Content\n\n- a line of content\n`;
const commit = (tree, path = TICKET) => project.stage({ [path]: page(tree) }).run('part-tree-check.mjs');

test('a tree whose every branch ends at a base, a thing that stands or an open question passes', () => {
  const result = commit(WHOLE);
  assert.equal(result.status, 0, result.output);
});

test('a branch that stops early refuses, naming the part and its line', () => {
  const result = commit(WHOLE.replace(' - base: FEAT-12', ''));
  assert.equal(result.status, 1);
  assert.match(result.output, /feat-1-three-clocks\.md:10: Enamel .*what is it made of.*Take It Apart Down To The Base/s);
  assert.doesNotMatch(result.output, /Dial|Lettering|Case/);
});

test('local, small and a name in brackets are no end', () => {
  for (const end of [' - local: only this clock has it', ' - a small part', ' (exists)']) {
    assert.equal(commit(WHOLE.replace(' - base: FEAT-12', end)).status, 1, end);
  }
});

test('an end that proves nothing refuses', () => {
  for (const [from, to] of [
    [`stands: ${OAK}`, 'stands: we have oak'],
    [`stands: ${OAK}`, 'stands: [Oak](../../design/elm.md)'],
    ['base: FEAT-12', 'base: soon'],
    ['open: does the town write in one hand or in two?', 'open: the lettering'],
  ]) {
    assert.equal(commit(WHOLE.replace(from, to)).status, 1, to);
  }
});

test('an empty tree refuses, and a page with none passes', () => {
  assert.equal(commit('To come.').status, 1);
  assert.equal(project.stage({ [TICKET]: '# Three Clocks\n\n- Dial\n' }).run('part-tree-check.mjs').status, 0);
});

test('an archived ticket, a record and a page left alone are not read', () => {
  const broken = '- Clock\n  - Dial';
  assert.equal(commit(broken, 'docs/development/archive/feat-1.md').status, 0);
  assert.equal(commit(broken, 'docs/records/log/2026-01-01.md').status, 0);
  project.commit({ 'docs/development/tickets/feat-2.md': page(broken) });
  assert.equal(project.stage({ 'docs/design/oak.md': '# Oak\n\nBrown.\n' }).run('part-tree-check.mjs').status, 0);
});

test('a page given by hand says how deep it goes and where the work starts', () => {
  project.write(TICKET, page(WHOLE.replace('    - Enamel - base: FEAT-12', '    - Enamel - base: FEAT-12\n    - Hands\n      - Brass - base: FEAT-13')));
  const result = project.run('part-tree-check.mjs', TICKET);
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /8 parts, 4 layers.*Brass \(FEAT-13\).*Enamel \(FEAT-12\).*1 open question/s);
  assert.equal(project.run('part-tree-check.mjs', 'docs/none.md').status, 2);
});
