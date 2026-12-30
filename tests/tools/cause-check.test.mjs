// The cases of the Cause Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const CHECK = 'cause-check.mjs';
const BUG = 'docs/development/tickets/bug-12-empty-receipt.md';

let project;
beforeEach(() => {
  project = new Project({ workflow: 'tickets' }).commit({ 'docs/index.md': '# Shop\n' });
});
afterEach(() => project.remove());

const page = (situation, { id = 'BUG-12', solution = '- Read the discount first.' } = {}) => `---\nid: ${id}\npriority: high\n---\n\n# The Receipt Is Empty\n\nThe receipt shows its lines.\n\n## Current Situation\n\n${situation}\n\n## Solution\n\n${solution}\n`;
const commit = (text, path = BUG) => project.stage({ [path]: text }).run(CHECK);
const refuses = (situation, pattern) => {
  const { status, output } = commit(page(situation));
  assert.equal(status, 1, `${situation}\n${output}`);
  assert.match(output, pattern);
};
const passes = (text, path) => {
  const { status, output } = commit(text, path);
  assert.equal(status, 0, `${text}\n${output}`);
};

const CAUSES = ['The receipt is empty because the total is read first', 'The receipt is empty due to a late total', 'The empty receipt is caused by the cart', 'The receipt is empty, since the total is read first'];
for (const cause of CAUSES) {
  test(`a cause refuses with its line and the fix, and passes with either word: ${cause}`, () => {
    refuses(`- The receipt opens.\n- ${cause}.`, /bug-12-empty-receipt\.md:13: .*(because|due to|caused by|since).*\(checked\).*\(argued\).*A Bug Is A Signal/s);
    passes(page(`- The receipt opens.\n- ${cause} (checked).`));
    passes(page(`- The receipt opens.\n- ${cause} (argued).`));
  });
}

test('a mark with more in its brackets passes, and one on the item beside it does not count', () => {
  passes(page('- The receipt is empty because the total is late (checked: the log of the run shows both).'));
  refuses('- The total is late (argued).\n- The receipt is empty because of that.\n- The cart is full (checked).', /:13: /);
});

test('a cause marked seen or guessed refuses, seen as the symptom', () => {
  refuses('- The receipt is empty because the total is late (seen).', /what is seen is the symptom/);
  refuses('- The receipt is empty because the total is late (guessed).', /\(argued\)/);
});

for (const time of ['0.12.7', 'v3', '2026-10-25', '14:05', 'the last release', 'last week', 'then', 'yesterday', 'Monday', 'March', 'the update', 'the release of the cart', 'FEAT-12', '[FEAT-12](/tickets/FEAT-12)', 'FEAT-12 landed', 'version 3', '3 days']) {
  test(`since with a time is no cause: since ${time}`, () => {
    passes(page(`- The receipt is empty since ${time}.`));
    passes(page(`- Since ${time}, the receipt is empty.`));
  });
}

test('since with a reason that opens like a time refuses', () => {
  refuses('- Nobody can update, since the update button is hidden.', /since/);
  refuses('- The receipt is empty since FEAT-12 took the wait out.', /since/);
  refuses('- The total is wrong since 3 lines are read twice.', /since/);
});

test('a cause in quotes, in code or in an address passes', () => {
  passes(page('- The page says "Closed because of rain".\n- The page says “Closed due to rain”.\n- The log prints `failed because of a timeout`.\n- The report is [on its page](/reports/empty-because-late).\n\n```\nempty because late\n```'));
});

test('a cause under another heading, in a feature or in the archive passes', () => {
  passes(page('- The receipt is empty.', { solution: '- Wait for the total, because the cart is slow.' }));
  passes(page('- The receipt is short because the first sale had one line.', { id: 'FEAT-3' }), 'docs/development/tickets/feat-3-long-receipt.md');
  passes(page('- The receipt is empty because the total is late.'), 'docs/development/archive/bugs/bug-12-empty-receipt.md');
});

test('a cause that stood before the commit passes, and the page read by hand refuses', () => {
  const old = '- The receipt is empty because the total is late.';
  project.commit({ [BUG]: page(old) });
  passes(page(`${old}\n- The receipt is short on a phone.`));
  assert.equal(project.run(CHECK, BUG).status, 1);
  refuses(`${old}\n- The receipt is short because the phone is small.`, /1 problem\n.*:13: /);
});

test('an item that runs over two lines is read as one', () => {
  passes(page('- The receipt is empty because the total\n  is late (argued).'));
  refuses('- The receipt is empty because the total\n  is late.', /:12: /);
});

test('a cause in a paragraph is named by its own line', () => {
  refuses('The receipt opens.\n\nThe receipt is empty because the total is late.', /:14: /);
  refuses('The receipt opens\non a phone because it is short.', /:12: /);
});

test('since at the end of a sentence tells a time', () => {
  passes(page('- The receipt was mended in May, and has been empty since.\n- It broke in June (and ever since).'));
});

test('a page read by hand prints what was read, and a missing page or no bug at all ends with exit code 2', () => {
  project.commit({ [BUG]: page('- The receipt is empty because the total is late (argued).\n- The receipt opens.'), 'docs/development/tickets/feat-3.md': page('- Fine.', { id: 'FEAT-3' }) });
  const { status, output } = project.run(CHECK, BUG, 'docs/development/tickets/feat-3.md');
  assert.equal(status, 0, output);
  assert.match(output, /read 1 bug and 1 cause/);
  assert.equal(project.run(CHECK, 'docs/none.md').status, 2);
  assert.equal(project.run(CHECK, 'docs/development/tickets/feat-3.md').status, 2);
});
