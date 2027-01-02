// The cases of the Plan Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const PLAN = 'docs/development/plan.md';
const IMPORT = '@docs/development/plan.md';
const LOG = '([14:05](/records/log/2026-10-23#1405))';
const page = ({ now = `From the director ${LOG}.\n\n1. Paying works: STORY-1`, stop = `- No new feature: \`FEAT\`. The director alone ends it ${LOG}.`, more = '' } = {}) =>
  `# Plan\n\n## What Goes Now\n\n${now}\n\n## What Does Not Start\n\n${stop}\n${more}`;

let project;
afterEach(() => project?.remove());
const check = (files, { workflow = 'tickets', args = [] } = {}) => {
  project?.remove();
  project = new Project({ workflow });
  return project.stage(files).run('plan-check.mjs', ...args);
};
const refuses = (files, said, options) => {
  const { status, output } = check(files, options);
  assert.equal(status, 1, output);
  assert.match(output, said);
};

test('a plan the entry point imports passes, on tickets and on the flow', () => {
  for (const workflow of ['tickets', 'flow']) {
    assert.equal(check({ 'CLAUDE.md': `# Shop\n\n${IMPORT}\n`, [PLAN]: page() }, { workflow }).status, 0);
  }
  assert.equal(check({ 'CLAUDE.md': '@AGENTS.md\n', 'AGENTS.md': `${IMPORT}\n`, [PLAN]: page() }).status, 0, 'by the page it imports');
  assert.equal(check({ 'AGENTS.md': `Read ${PLAN} first.\n`, [PLAN]: page() }).status, 0, 'an entry point that imports nothing names it');
});

test('an entry point that leaves the plan out refuses, and so does one that only names it where it could import it', () => {
  refuses({ 'CLAUDE.md': '# Shop\n', [PLAN]: page() }, /CLAUDE\.md.*@docs\/development\/plan\.md/);
  refuses({ 'CLAUDE.md': `Read ${PLAN} first.\n`, [PLAN]: page() }, /CLAUDE\.md/);
  refuses({ 'CLAUDE.md': `\`\`\`\n${IMPORT}\n\`\`\`\n`, [PLAN]: page() }, /CLAUDE\.md/);
  refuses({ 'AGENTS.md': '# Shop\n', [PLAN]: page() }, /AGENTS\.md/);
  refuses({ [PLAN]: page() }, /no entry point/i);
  refuses({ 'CLAUDE.md': '# Shop\n' }, /no plan/i);
});

test('a plan past fifty lines refuses, with its count', () => {
  const base = page({ more: '\n## Promised\n\n' });
  const lines = (count) => base + '- More\n'.repeat(count - base.split('\n').length + 1);
  assert.equal(check({ 'CLAUDE.md': IMPORT, [PLAN]: lines(50) }).status, 0);
  refuses({ 'CLAUDE.md': IMPORT, [PLAN]: lines(51) }, /51 lines/);
});

test('a missing heading, and a part or a stop with no log entry, refuse, and an empty section passes', () => {
  const files = (text) => ({ 'CLAUDE.md': IMPORT, [PLAN]: text });
  refuses(files(page().replace('What Does Not Start', 'Later')), /What Does Not Start/);
  refuses(files(page().replace('What Goes Now', 'Now')), /What Goes Now/);
  refuses(files(page({ now: '1. Paying works: STORY-1' })), /What Goes Now.*log entry/);
  refuses(files(page({ stop: '- No new feature: `FEAT`' })), /No new feature.*log entry/);
  assert.equal(check(files(page({ now: '`-`', stop: '`-`' }))).status, 0);
});

test("a stage of the user's journey that no part serves is named, and refuses nothing", () => {
  const plan = (journey, ...parts) => check({ 'CLAUDE.md': IMPORT, [PLAN]: page({ now: `From the director ${LOG}.\n\n${journey}\n\n${parts.map((part, at) => `${at + 1}. ${part}: STORY-${at + 1}`).join('\n')}` }) });
  const JOURNEY = "The user's journey: finding, trying, paying, coming back.";
  const { status, output } = plan(JOURNEY, 'Paying works, for paying', 'A new page for trying things');
  assert.equal(status, 0, output);
  assert.match(output, /serves finding, trying or coming back\./);
  assert.match(output, /\(The Plan Page: The User's Journey\)/);
  assert.match(plan(JOURNEY, 'Search, for finding and Trying', 'Paying works, for paying').output, /serves coming back\./);
  assert.match(plan(JOURNEY, 'A faster start, for the whole journey', 'The rest of the line').output, /serves finding, trying, paying or coming back/);
  assert.deepEqual(plan(JOURNEY, 'Search, for finding, trying', 'Paying works, for paying', 'Reminders, for coming back'), { status: 0, output: '' });
  assert.match(plan("The user's journey: looking and picking, paying, and coming back", 'Search, for looking and picking').output, /serves paying or coming back\./);
  assert.deepEqual(plan('Every part in its order.', 'Paying works, for paying'), { status: 0, output: '' }, 'a plan with no journey');
});

test('on the simple workflow the import alone is asked for', () => {
  assert.equal(check({ 'CLAUDE.md': IMPORT, [PLAN]: '# Plan\n\nPaying works first.\n' }, { workflow: 'simple' }).status, 0);
  refuses({ 'CLAUDE.md': '# Shop\n', [PLAN]: '# Plan\n' }, /CLAUDE\.md/, { workflow: 'simple' });
});

test('as a step of a commit it reads what is staged, and ends at once where neither page is', () => {
  const staged = { args: ['--staged'] };
  refuses({ 'CLAUDE.md': '# Shop\n', [PLAN]: page() }, /CLAUDE\.md/, staged);
  project.write('CLAUDE.md', `${IMPORT}\n`);
  assert.equal(project.run('plan-check.mjs', '--staged').status, 1, 'the import is not staged yet');
  project.commit({ 'CLAUDE.md': '# Shop\n' });
  assert.equal(project.stage({ 'docs/index.md': '# Shop\n' }).run('plan-check.mjs', '--staged').status, 0);
});

test('--not-built names the tickets behind the marks that no line of the plan names, the first priority first', () => {
  const MARK = '(Not Yet Implemented)';
  const ticket = (id, title, more = '') => `---\nid: ${id}\n${more}---\n\n# ${title}\n`;
  const pages = {
    'CLAUDE.md': IMPORT,
    [PLAN]: page({ now: `From the director ${LOG}.\n\n1. Paying works: FEAT-1` }),
    'docs/features/checkout/gift.md': `# Gift\n\n- A card [${MARK}](/tickets/FEAT-1).\n- A ribbon ([Not Yet Implemented](/tickets/FEAT-2)).\n- Paper ${MARK}, see [Paper](/tickets/FEAT-3)\n`,
    'docs/features/checkout/pay.md': `# Pay\n\nA ribbon on the bill ${MARK} [Ribbon](/tickets/FEAT-2), a stamp ${MARK}\n\n- A seal ${MARK}\n- Wax ${MARK} [Wax](/tickets/FEAT-4)\n\n\`\`\`\n- An example ${MARK} FEAT-9\n\`\`\`\n`,
    'docs/features/search.md': `# Search\n\n- Typos ${MARK} [Typos](/epics/EPIC-7)\n`,
    'docs/development/notes.md': `A note on ${MARK} FEAT-8\n`,
    'docs/development/tickets/feat-2.md': ticket('FEAT-2', 'Tie A Ribbon', 'priority: low\n'),
    'docs/development/tickets/feat-3.md': ticket('FEAT-3', 'Wrap It In Paper', 'priority: high\n'),
    'docs/development/archive/feat-4.md': ticket('FEAT-4', 'Seal With Wax'),
  };
  const all = check(pages, { args: ['--not-built'] });
  assert.equal(all.status, 0, all.output);
  assert.deepEqual(all.output.trim().split('\n'), [
    'plan-check: 3 pages with a mark for a part not built yet, and 4 tickets behind them that no line of docs/development/plan.md names (The Plan Page: The User\'s Journey)',
    '- FEAT-3, high, Wrap It In Paper: docs/features/checkout/gift.md',
    '- EPIC-7: docs/features/search.md',
    '- FEAT-2, low, Tie A Ribbon: docs/features/checkout/gift.md, docs/features/checkout/pay.md',
    '- FEAT-4 is done, so its mark goes: docs/features/checkout/pay.md',
    '- A mark with no ticket: docs/features/checkout/pay.md:5',
  ]);
  const one = project.run('plan-check.mjs', '--not-built', 'docs/features/search.md');
  assert.match(one.output, /^plan-check: 1 page with a mark.* and 1 ticket behind it.*\n- EPIC-7/);
  assert.equal(project.run('plan-check.mjs', '--not-built', 'docs/features/checkout/').output.includes('EPIC-7'), false);
});

test('--not-built refuses a path with no knowledge page, and says so where nothing is marked', () => {
  const files = { 'CLAUDE.md': IMPORT, [PLAN]: page(), 'docs/features/search.md': '# Search\n' };
  refuses(files, /docs\/feature holds no knowledge page/, { args: ['--not-built', 'docs/feature'] });
  const { status, output } = project.run('plan-check.mjs', '--not-built', 'docs/features');
  assert.equal(status, 0, output);
  assert.match(output, /No mark for a part not built yet on 1 page/);
});

test('--not-built counts every id inside a span of one prefix in the plan as planned', () => {
  const pages = {
    'CLAUDE.md': IMPORT,
    [PLAN]: page({ now: `From the director ${LOG}.\n\n1. Paying works: [FEAT-1](/tickets/FEAT-1) to [FEAT-9](/tickets/FEAT-9)` }),
    'docs/features/checkout.md': '# Checkout\n\n- A receipt (Not Yet Implemented) [Receipt](/tickets/FEAT-5)\n',
  };
  const { status, output } = check(pages, { args: ['--not-built'] });
  assert.equal(status, 0, output);
  assert.match(output, /and 0 tickets behind it/);
  project.write(PLAN, page({ now: `From the director ${LOG}.\n\n1. Paying works: [FEAT-9](/tickets/FEAT-9) to [FEAT-1](/tickets/FEAT-1), FEAT-1 to BUG-9` }));
  assert.match(project.run('plan-check.mjs', '--not-built').output, /- FEAT-5:/);
});
