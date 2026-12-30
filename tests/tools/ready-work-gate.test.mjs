// The cases of the Ready Work Gate spec, run against the base script as a Claude Code hook and by hand.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const SCRIPT = 'ready-work-gate.mjs';
const FEATURES = 'docs/development/features';
const DONE = '\n## Done\n\n### Proof\n\n- The button saves: [Settings](/settings)\n';
const REFUSED = 2;

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const page = (id, { story = 'STORY-1', go = true, done = '', fields = '' } = {}) =>
  `---\nid: ${id}\n${story ? `story: ${story}\n` : ''}${go ? 'go: 2026-10-23#1405\n' : ''}${fields}---\n\n# Name Of ${id}\n${done}`;
const at = (id) => `${FEATURES}/${id.toLowerCase()}.md`;

function setUp(pages, settings = {}) {
  project = new Project({ workflow: 'tickets', ...settings });
  // The ticket a builder of these tests is sent to, unless its brief names another.
  const all = { 'FEAT-9': { story: 'STORY-9', fields: 'size: small\n' }, ...pages };
  project.commit(Object.fromEntries(Object.entries(all).map(([id, options]) => [at(id), page(id, options)])));
}

// Commits pages on a branch of their own, and goes back to the trunk.
function build(branch, pages, trunk = 'main') {
  project.git('switch', '-q', '-c', branch, trunk);
  project.commit(Object.fromEntries(Object.entries(pages).map(([id, options]) => [at(id), page(id, options)])));
  project.git('switch', '-q', trunk);
}

const launch = (input) => project.hook(SCRIPT, JSON.stringify({ tool_name: 'Agent', tool_input: input }), 'hook');
const builder = (prompt = 'Build STORY-9.') => launch({ description: 'builder-4', prompt });

function assertRefused(result, ...words) {
  assert.equal(result.status, REFUSED, result.output);
  for (const word of words) {
    assert.ok(result.output.includes(word), `${word} in ${result.output}`);
  }
}

test('one finished branch refuses the next builder, and names what waits and the ways out', () => {
  setUp({ 'FEAT-1': {} });
  build('story-1', { 'FEAT-1': { done: DONE } });
  assertRefused(builder(), 'story-1', 'FEAT-1', 'aside:', 'Ready Work Goes First');
});

const AT_ONE = { fields: 'size: small\nagent: builder-1\n' };

test('a finished ticket waits to land, also while its story has more to build', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {} });
  build('story-1', { 'FEAT-1': { done: DONE } });
  assertRefused(builder(), 'story-1: FEAT-1');
});

test('a branch is at work while somebody builds the next ticket on it, and refuses nothing', () => {
  setUp({ 'FEAT-1': AT_ONE, 'FEAT-2': AT_ONE });
  build('story-1', { 'FEAT-1': { ...AT_ONE, done: DONE } });
  assert.equal(builder().status, 0, 'the same builder holds the next ticket');
  project.remove();
  setUp({ 'FEAT-1': {}, 'FEAT-2': AT_ONE });
  build('story-1', { 'FEAT-1': { done: DONE }, 'FEAT-2': { ...AT_ONE, done: '\nBegun.\n' } });
  assert.equal(builder().status, 0, 'the next ticket has begun on the branch');
});

test('a ticket of the story at work on another branch, or begun by an agent that is gone, holds no landing up', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': AT_ONE });
  build('feat-1', { 'FEAT-1': { done: DONE } });
  assertRefused(builder(), 'feat-1');
  project.remove();
  setUp({ 'FEAT-1': {}, 'FEAT-2': {} });
  build('story-1', { 'FEAT-1': { done: DONE }, 'FEAT-2': { done: '\nBegun.\n' } });
  assertRefused(builder(), 'story-1');
});

test('a ticket of the story without a go, or of another story, holds nothing up', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': { go: false }, 'FEAT-3': { story: 'STORY-10' } });
  build('story-1', { 'FEAT-1': { done: DONE } });
  assertRefused(builder(), 'story-1');
});

test('a ticket outside a story waits by itself', () => {
  setUp({ 'BUG-1': { story: '' }, 'BUG-2': { story: '' } });
  build('bug-1', { 'BUG-1': { story: '', done: DONE } });
  assertRefused(builder(), 'BUG-1');
});

test('an empty Done part, and one with no Proof, are not finished', () => {
  setUp({ 'FEAT-1': {} });
  build('a', { 'FEAT-1': { done: '\n## Done\n' } });
  build('b', { 'FEAT-1': { done: '\n## Done\n\n### Proof\n\n### Veto\n\n- A pick\n' } });
  build('c', { 'FEAT-1': { done: '\n## Done\n\n### Proof\n\n`-`\n' } });
  assert.equal(builder().status, 0);
});

test('a branch landed by a squash waits no more, also once the trunk moved on or archived the ticket', () => {
  setUp({ 'FEAT-1': {} });
  build('story-1', { 'FEAT-1': { done: DONE } });
  project.git('rm', '-q', at('FEAT-1'));
  project.commit({ 'docs/development/archive/features/feat-1.md': page('FEAT-1', { done: `${DONE}\n### Learned\n\n- More\n` }) });
  assert.equal(builder().status, 0);
});

test('a branch set aside in its ticket waits no more, written on the trunk before its commit', () => {
  setUp({ 'FEAT-1': {} });
  build('story-1', { 'FEAT-1': { done: DONE } });
  project.write(at('FEAT-1'), page('FEAT-1', { fields: 'aside:\n' }));
  assertRefused(builder(), 'story-1');
  project.write(at('FEAT-1'), page('FEAT-1', { fields: 'aside: main is red\n' }));
  assert.equal(builder().status, 0);
});

test('a builder for the waiting work itself starts', () => {
  setUp({ 'FEAT-1': {} });
  build('story-1', { 'FEAT-1': { done: DONE } });
  assert.equal(builder('Fix what the checks found on FEAT-1.').status, 0);
  assert.equal(builder('Take over STORY-1 in its worktree.').status, 0);
  assertRefused(builder('Build STORY-11 and FEAT-12.'), 'story-1');
});

test('only a builder is held back, by a session start as well', () => {
  setUp({ 'FEAT-1': {} });
  build('story-1', { 'FEAT-1': { done: DONE } });
  for (const input of [
    { description: 'tester-2 for builder-1', prompt: 'Test STORY-9.' },
    { description: 'Find the save button', prompt: 'Search the code. A builder needs it.' },
    { subagent_type: 'Explore', description: 'healer-3', prompt: 'Main is red.' },
  ]) {
    assert.equal(launch(input).status, 0, input.description);
  }
  assertRefused(launch({ title: 'Shop - dec 27 - builder-2', prompt: 'Build STORY-9.' }), 'story-1');
  assertRefused(launch({ description: 'Build the cart', prompt: '# Builder-2\n\nBuild STORY-9.' }), 'story-1');
});

test('the trunk the project names is the one read, and a promoted branch never waits', () => {
  setUp({ 'FEAT-1': {} }, { trunk: 'dev', promoted: ['acc'] });
  project.git('branch', '-m', 'dev');
  build('acc', { 'FEAT-1': { done: DONE } }, 'dev');
  assert.equal(builder().status, 0);
  build('story-1', { 'FEAT-1': { done: DONE } }, 'dev');
  assertRefused(builder(), 'story-1');
});

test('the answer is the same from a worktree', () => {
  setUp({ 'FEAT-1': {} });
  build('story-1', { 'FEAT-1': { done: DONE } });
  project.git('worktree', 'add', '-q', 'tree', '-b', 'other');
  const result = project.withinIn('tree', {}, SCRIPT, JSON.stringify({ tool_input: { description: 'builder-4', prompt: '' } }), 'hook');
  assertRefused(result, 'story-1');
  project.git('worktree', 'add', '-q', 'built', 'story-1');
  assertRefused(project.withinIn('built', {}, SCRIPT, JSON.stringify({ tool_input: { description: 'builder-4', prompt: '' } }), 'hook'), 'story-1');
});

test('another workflow, and a folder with no trunk, refuse nothing', () => {
  setUp({ 'FEAT-1': {} }, { workflow: 'simple' });
  build('story-1', { 'FEAT-1': { done: DONE } });
  assert.equal(builder().status, 0);
  project.remove();
  setUp({ 'FEAT-1': {} }, { trunk: 'none-such' });
  assert.equal(builder().status, 0);
});

test('by hand it lists what waits, and says when nothing does', () => {
  setUp({ 'FEAT-1': {} });
  assert.match(project.run(SCRIPT).output, /nothing waits/i);
  build('story-1', { 'FEAT-1': { done: DONE } });
  const { status, output } = project.run(SCRIPT);
  assert.equal(status, 0);
  assert.match(output, /story-1.*FEAT-1/);
});

const sized = (size, more = {}) => ({ fields: size === undefined ? '' : `size: ${size}\n`, ...more });

test('a builder starts on a small ticket alone', () => {
  setUp({ 'FEAT-1': sized('small'), 'FEAT-2': sized('medium'), 'FEAT-3': sized('large'), 'FEAT-4': sized() });
  assert.equal(builder('Build FEAT-1.').status, 0);
  assertRefused(builder('Build FEAT-2.'), 'FEAT-2', 'medium', 'cut', 'uncut:', 'A Builder Starts On A Small Ticket');
  assertRefused(builder('Build FEAT-3.'), 'FEAT-3', 'large');
  assertRefused(builder('Build FEAT-4.'), 'FEAT-4', 'no size');
});

test('a size that says why the ticket cannot be cut starts, and one with an empty reason does not', () => {
  setUp({
    'FEAT-1': sized("'large, uncut: every page changes at once'"), 'FEAT-2': sized("'large, uncut:'"), 'FEAT-3': sized('small, was medium'),
    'FEAT-4': sized('"large, uncut: the shop\'s every page changes"'), 'FEAT-5': sized("'small, was medium: one page less'"),
  });
  for (const id of ['FEAT-1', 'FEAT-3', 'FEAT-4', 'FEAT-5']) {
    assert.equal(builder(`Build ${id}.`).status, 0, id);
  }
  assertRefused(builder('Build FEAT-2.'), 'FEAT-2', "size: 'large, uncut: <reason>'");
});

test('a reason outside quotes is refused with the line to write, since the wiki cannot read it, and a finished ticket still lands', () => {
  setUp({ 'FEAT-1': sized('large, uncut: every page changes at once'), 'FEAT-2': sized("medium, uncut: the shop's pages share it") });
  assertRefused(builder('Build FEAT-1.'), 'FEAT-1', "size: 'large, uncut: every page changes at once'", 'quotes');
  assertRefused(builder('Build FEAT-2.'), `size: "medium, uncut: the shop's pages share it"`);
  build('story-1', { 'FEAT-1': sized('large, uncut: every page changes at once', { done: DONE }) });
  assert.equal(builder('Fix what the checks found on FEAT-1.').status, 0);
});

test('a story is read by its tickets with a go that are left to build', () => {
  setUp({ 'FEAT-1': sized('small'), 'FEAT-2': sized('large', { go: false }), 'FEAT-3': sized('large', { done: DONE }), 'FEAT-4': sized('large', { story: 'STORY-2' }) });
  assert.equal(builder('Build STORY-1.').status, 0);
  const result = builder('Build STORY-2.');
  assertRefused(result, 'FEAT-4');
  assert.doesNotMatch(result.output, /FEAT-[123]/);
});

test('a ticket finished on its branch passes at any size, since it only has to land', () => {
  setUp({ 'FEAT-1': sized('large') });
  assertRefused(builder('Build FEAT-1.'), 'FEAT-1');
  build('story-1', { 'FEAT-1': sized('large', { done: DONE }) });
  assert.equal(builder('Fix what the checks found on FEAT-1.').status, 0);
});

test('a ticket filed and not yet committed is read, and only a builder is asked', () => {
  setUp({ 'FEAT-1': sized('small') });
  project.write(at('FEAT-2'), page('FEAT-2', sized('large')));
  assertRefused(builder('Build FEAT-2.'), 'FEAT-2');
  assert.equal(launch({ description: 'designer-1', prompt: 'Cut FEAT-2 into small ones.' }).status, 0);
});

test('a builder starts on a filed ticket with its go, and never on a brief alone', () => {
  setUp({ 'FEAT-1': sized('small', { go: false }) });
  assertRefused(builder('Fix the crooked header.'), 'names no ticket', 'Building A Ticket');
  assertRefused(builder('Build FEAT-1.'), 'FEAT-1', 'go');
  assertRefused(builder('Build FEAT-404.'), 'FEAT-404');
  assert.equal(builder('Build FEAT-9. It rests on FEAT-1.').status, 0);
  assert.equal(launch({ description: 'scout-1', prompt: 'Find the crooked header.' }).status, 0);
});

const held = (number, more = {}) => ({ fields: `size: small\nagent: builder-${number}\n`, ...more });

test('no builder starts past the number the project runs at once', () => {
  setUp({ 'FEAT-1': held(1), 'FEAT-2': held(2), 'FEAT-3': held(3) });
  assertRefused(builder(), '3 builders', 'builder-1: FEAT-1', 'builders', 'Agent Roles');
  project.remove();
  setUp({ 'FEAT-1': held(1), 'FEAT-2': held(2), 'FEAT-3': held(3) }, { builders: 4 });
  assert.equal(builder().status, 0);
});

test('one builder with several tickets counts once, and a finished one, a tester and a ticket given again do not count', () => {
  setUp({ 'FEAT-1': held(1), 'FEAT-2': held(1), 'FEAT-3': held(2, { done: DONE }), 'FEAT-4': { fields: 'size: small\nagent: tester-1\n' } }, { builders: 2 });
  assert.equal(builder().status, 0);
  project.remove();
  setUp({ 'FEAT-1': held(1) }, { builders: 1 });
  assertRefused(builder(), 'builder-1');
  assert.equal(builder('Go on with FEAT-1, its builder is gone.').status, 0);
});

test('an archived ticket is over, with a Proof or without one, and holds no builder back', () => {
  const old = (number) => page(`FEAT-${number}`, { ...held(number), done: '\n## Done\n\nThe button saves.\n' });
  setUp({}, { builders: 1 });
  project.commit({ 'docs/development/archive/features/feat-1.md': old(1), 'docs/development/archive/features/feat-2.md': old(2) });
  assert.equal(builder().status, 0, builder().output);
  project.commit({ [at('FEAT-3')]: page('FEAT-3', held(3)) });
  assertRefused(builder(), '1 builders', 'builder-3: FEAT-3');
});

test('a landed ticket from before the Proof is over outside the archive too, and the way out the refusal names holds', () => {
  const landed = '\n## Done\n\n- The button saves.\n';
  setUp({ 'FEAT-1': { ...held(1), done: landed }, 'FEAT-2': { ...held(2), done: landed } }, { builders: 1 });
  assert.equal(builder().status, 0, builder().output);
  project.commit({ [at('FEAT-1')]: page('FEAT-1', { fields: 'size: small\n', done: landed }) });
  assert.equal(builder().status, 0, 'with the agent taken out, the ticket takes no place in line');
  project.commit({ [at('FEAT-3')]: page('FEAT-3', held(3)) });
  assertRefused(builder(), '1 builders', 'builder-3: FEAT-3', 'wait for a builder again');
  project.commit({ [at('FEAT-3')]: page('FEAT-3', { ...held(3), done: '\n## Done\n\n### Proof\n\n### Veto\n\n-\n' }) });
  assertRefused(builder(), 'builder-3: FEAT-3');
});

test('a Done part without a Proof that stands on a branch alone has not landed, so its builder is at work', () => {
  setUp({ 'FEAT-1': held(1) }, { builders: 1 });
  project.git('switch', '-q', '-c', 'story-1', 'main');
  project.commit({ [at('FEAT-1')]: page('FEAT-1', { ...held(1), done: '\n## Done\n\n- The button saves.\n' }) });
  assertRefused(builder(), 'builder-1: FEAT-1');
});
