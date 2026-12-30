// The cases of the Mended Bugs Check spec, run against the base script on a branch of its own.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const CHECK = 'mended-bugs-check.mjs';
const FEATURE = 'docs/development/features/feat-9-new-receipt.md';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const page = (id, title, done = '') => `---\nid: ${id}\n---\n\n# ${title}\n${done}`;
const answered = (...lines) => page('FEAT-9', 'New Receipt', `\n## Done\n\n### Proof\n\n- [The receipt](/receipt)\n\n### Mended Bugs\n\n${lines.join('\n')}\n\n### Learned\n\nNothing about BUG-12.\n`);

// A main where BUG-12 is mended with a check, and a branch for FEAT-9 that changes the given files.
function branch(files, { subject = 'feat(FEAT-9): a new receipt' } = {}) {
  project = new Project({ workflow: 'tickets' });
  project.commit({
    'src/receipt.ts': '// BUG-12: the total waits for the payment.\nexport const total = 1;\n',
    'src/cart.ts': '// FEAT-3 asked for the badge.\nexport const badge = 1;\n',
    'tests/receipt.test.ts': "test('the receipt is never empty @bug-12', () => {});\n",
    'docs/development/archive/bugs/bug-12-empty-receipt.md': page('BUG-12', 'The Receipt Is Empty'),
    'docs/development/archive/features/feat-3-badge.md': page('FEAT-3', 'The Badge'),
    [FEATURE]: page('FEAT-9', 'New Receipt'),
  });
  project.git('switch', '-q', '-c', 'feat-9');
  for (const [path, content] of Object.entries(files)) {
    project.write(path, content);
  }
  project.git('add', '-A');
  project.git('commit', '-q', '-m', subject);
}
const check = (...args) => project.run(CHECK, ...args);

const NO_CHECK = { 'tests/receipt.test.ts': "test('the receipt opens', () => {});\n" };

test('a branch that deletes the check of a mended bug refuses, with the bug, its title, the file and the three answers', () => {
  branch(NO_CHECK);
  const { status, output } = check();
  assert.equal(status, 1);
  assert.match(output, /BUG-12 - The Receipt Is Empty/);
  assert.match(output, /tests\/receipt\.test\.ts/);
  assert.match(output, /### Mended Bugs.*held.*gone.*back/s);
  assert.match(output, /Building A Ticket/);
});

for (const line of ['- BUG-12, held: the case of the button checks that the total is not back at zero.', '- [BUG-12](/tickets/BUG-12), gone: the old receipt left the product.', '- BUG-12, back: the receipt is empty again, which [BUG-31](/tickets/BUG-31) holds.']) {
  test(`an answer in the Done part passes: ${line}`, () => {
    branch({ ...NO_CHECK, [FEATURE]: answered(line) });
    const { status, output } = check();
    assert.equal(status, 0, output);
    assert.match(output, /name 1 mended bug, answered/);
  });
}

test('an answer with none of the three words refuses, and so does a bug that is back with no new ticket', () => {
  branch({ ...NO_CHECK, [FEATURE]: answered('- BUG-12: looked at.') });
  assert.equal(check().status, 1);
  project.remove();
  branch({ ...NO_CHECK, [FEATURE]: answered('- BUG-12, back: the receipt is empty again.') });
  const { status, output } = check();
  assert.equal(status, 1);
  assert.match(output, /BUG-12.*names no new bug/);
});

test('a bug named under another heading of the Done part, or on a page the branch leaves alone, is no answer', () => {
  branch({ ...NO_CHECK, [FEATURE]: answered('- BUG-40, held: another one.') });
  assert.equal(check().status, 1);
});

test('a line that moves and names the bug again passes, and so does the branch of the bug itself', () => {
  branch({ 'src/receipt.ts': 'export const total = 1;\n', 'src/total.ts': '// BUG-12: the total waits for the payment.\n' });
  assert.equal(check().status, 0);
  project.remove();
  branch(NO_CHECK, { subject: 'fix(BUG-12): the receipt waits' });
  assert.equal(check().status, 0);
});

test('a feature named in a removed line is listed and needs no word', () => {
  branch({ 'src/cart.ts': 'export const badge = 2;\n' });
  const { status, output } = check();
  assert.equal(status, 0);
  assert.match(output, /Also named: FEAT-3 - The Badge/);
});

test('a removed line of a page, and a word that only holds the letters, name no bug', () => {
  branch({ 'docs/development/archive/bugs/bug-12-empty-receipt.md': page('BUG-12', 'The Empty Receipt'), 'src/cart.ts': 'export const badge = 2; // debug-12\n' });
  project.commit({ 'src/cart.ts': 'export const badge = 2;\n' });
  assert.equal(check().status, 0);
});

test('a removed line that opens with two dashes is read as a line, never as a file\'s name', () => {
  branch(NO_CHECK);
  project.git('switch', '-q', 'main');
  project.commit({ 'src/total.sql': '-- BUG-12: the total waits.\nselect 1;\n' });
  project.git('switch', '-q', '-c', 'feat-10');
  project.commit({ 'src/total.sql': 'select 1;\n' });
  const { status, output } = check();
  assert.equal(status, 1);
  assert.match(output, /src\/total\.sql/);
});

test('it reads the branch it is given, says how many lines it read, and refuses a branch it cannot find', () => {
  branch(NO_CHECK);
  project.git('switch', '-q', 'main');
  assert.equal(check('feat-9').status, 1);
  const { status, output } = check('feat-77');
  assert.equal(status, 2);
  assert.match(output, /feat-77/);
  assert.match(check('main').output, /read 0 removed lines/);
});
