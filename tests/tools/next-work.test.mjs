// The cases of the Next Work spec, run against the base script by hand and through the Ready Work Gate.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const FOLDER = 'docs/development/tickets';
const DONE = '\n## Done\n\n### Proof\n\n- [It works](/settings)\n';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const at = (id) => `${FOLDER}/${id.toLowerCase()}.md`;
const page = (id, { story, go = '2026-10-23#1200', size = 'small', waits = '`-`', body = '', ...fields } = {}) =>
  ['---', `id: ${id}`, ...(story ? [`story: ${story}`] : []), ...(go ? [`go: ${go}`] : []), ...(size ? [`size: ${size}`] : []), ...Object.entries(fields).map(([name, value]) => `${name}: ${value}`), '---', '', `# Name Of ${id}`, '', '## Depends On', '', waits, '', body, ''].join('\n');

function setUp(pages, settings = {}) {
  project = new Project({ workflow: 'tickets', ...settings });
  project.commit(Object.fromEntries(Object.entries(pages).map(([id, options]) => [at(id), page(id, options)])));
}
const next = () => {
  const { status, output } = project.run('next-work.mjs');
  assert.equal(status, 0, output);
  return output;
};
const order = () => [...next().matchAll(/^\d+\. ([A-Z]+-\d+)/gm)].map((match) => match[1]);

test('the oldest go comes first, so the newest message waits its turn', () => {
  setUp({ 'FEAT-1': { go: '2026-10-24#0900' }, 'FEAT-2': { go: '2026-10-23#1405' }, 'FEAT-3': { go: '2026-10-23#0910' } });
  assert.deepEqual(order(), ['FEAT-3', 'FEAT-2', 'FEAT-1']);
});

test('the director\'s now comes before all, then the priority, medium where none is given', () => {
  setUp({
    'FEAT-1': { priority: 'low' }, 'FEAT-2': {}, 'FEAT-3': { priority: 'high' },
    'FEAT-4': { priority: 'now, 2026-10-25#1000', go: '2026-10-25#1000' },
  });
  assert.deepEqual(order(), ['FEAT-4', 'FEAT-3', 'FEAT-2', 'FEAT-1']);
});

test('a now that names no log entry counts as none, and the list says so', () => {
  setUp({ 'FEAT-1': { go: '2026-10-25#1000', priority: 'now' }, 'FEAT-2': {} });
  assert.deepEqual(order(), ['FEAT-2', 'FEAT-1']);
  assert.match(next(), /FEAT-1.*log entry/);
});

test('what is broken comes before what is new, and what the most waits on before the rest', () => {
  setUp({ 'FEAT-1': {}, 'BUG-2': {}, 'FEAT-3': {}, 'FEAT-4': { story: 'STORY-1' }, 'STORY-8': { go: '', size: '', waits: '- [STORY-1](/tickets/STORY-1), for its map' } });
  assert.deepEqual(order(), ['BUG-2', 'STORY-1', 'FEAT-1', 'FEAT-3']);
});

test('a story stands once, by the best of its tickets, and names the next one to build', () => {
  setUp({ 'FEAT-1': { story: 'STORY-1' }, 'FEAT-2': { story: 'STORY-1', priority: 'high' }, 'FEAT-3': {} });
  assert.deepEqual(order(), ['STORY-1', 'FEAT-3']);
  assert.match(next(), /STORY-1.*FEAT-1, FEAT-2/);
});

test('work at a builder, finished, aside, with no go, a question or a wait is left out', () => {
  setUp({
    'FEAT-1': { agent: 'builder-1' }, 'FEAT-2': { body: DONE }, 'FEAT-3': { go: '' }, 'FEAT-4': { body: '## Question\n\nWhich one?' },
    'FEAT-5': { aside: 'main is red' }, 'FEAT-6': { story: 'STORY-2' }, 'FEAT-7': { story: 'STORY-3' }, 'FEAT-8': {},
    'STORY-2': { go: '', size: '', waits: '- [STORY-3](/tickets/STORY-3), for its map' },
  });
  assert.deepEqual(order(), ['STORY-3', 'FEAT-8']);
});

test('a story comes free once the one it waits on is finished', () => {
  setUp({ 'FEAT-6': { story: 'STORY-2' }, 'FEAT-7': { story: 'STORY-3', body: DONE }, 'STORY-2': { go: '', size: '', waits: '- [STORY-3](/tickets/STORY-3), for its map' } });
  assert.deepEqual(order(), ['STORY-2']);
});

test('a ticket that is not small keeps its place and is marked to be cut first', () => {
  setUp({ 'FEAT-1': { size: 'large', go: '2026-10-20#0900' }, 'FEAT-2': {} });
  assert.deepEqual(order(), ['FEAT-1', 'FEAT-2']);
  assert.match(next(), /1\. FEAT-1.*cut it first/);
  assert.doesNotMatch(next(), /2\. FEAT-2.*cut/);
});

test('it says when nothing waits', () => {
  setUp({});
  assert.match(next(), /nothing with its go waits/i);
});

const launch = (prompt) => project.hook('ready-work-gate.mjs', JSON.stringify({ tool_input: { description: 'builder-4', prompt } }), 'hook');
const FOUR = { 'FEAT-1': { go: '2026-10-21#0900' }, 'FEAT-2': { go: '2026-10-22#0900' }, 'FEAT-3': { go: '2026-10-23#0900' }, 'FEAT-4': { go: '2026-10-25#0900' } };

test('a builder starts on one of the first in line, and never on the newest ask because it is new', () => {
  setUp(FOUR);
  for (const id of ['FEAT-1', 'FEAT-2', 'FEAT-3']) {
    assert.equal(launch(`Build ${id}.`).status, 0, id);
  }
  const { status, output } = launch('Build FEAT-4.');
  assert.equal(status, 2);
  assert.match(output, /FEAT-4.*FEAT-1.*FEAT-2.*FEAT-3.*priority: now.*What Is Built Next/s);
  project.write(at('FEAT-4'), page('FEAT-4', { ...FOUR['FEAT-4'], priority: 'now, 2026-10-25#0900' }));
  assert.equal(launch('Build FEAT-4.').status, 0);
});

test('a project that runs one builder at once takes the first alone', () => {
  setUp(FOUR, { builders: 1 });
  assert.equal(launch('Build FEAT-1.').status, 0);
  assert.equal(launch('Build FEAT-2.').status, 2);
});

test('a ticket whose builder is gone is taken over, wherever it stands in line', () => {
  setUp({ ...FOUR, 'FEAT-4': { ...FOUR['FEAT-4'], agent: 'builder-1' } });
  assert.equal(launch('Go on with FEAT-4.').status, 0);
});

test('a story that has begun comes before a new one of a higher priority, and after a now', () => {
  setUp({
    'FEAT-1': { story: 'STORY-1', body: DONE }, 'FEAT-2': { story: 'STORY-1', priority: 'low' }, 'FEAT-3': { priority: 'high' },
    'HEAL-4': { priority: 'now, main is red', go: '2026-10-25#1000' },
  });
  assert.deepEqual(order(), ['HEAL-4', 'STORY-1', 'FEAT-3']);
});

test('a rework left open holds no story that waits on the reworked one', () => {
  setUp({
    'FEAT-1': { story: 'STORY-3', body: DONE }, 'FEAT-2': { story: 'STORY-3', rework: 'FEAT-1', go: '' }, 'FEAT-6': { story: 'STORY-2' },
    'STORY-2': { go: '', size: '', waits: '- [STORY-3](/tickets/STORY-3), for its map' },
  });
  assert.deepEqual(order(), ['STORY-2']);
});

test('a blocker finished on its branch alone has not landed, so the story still waits', () => {
  setUp({ 'FEAT-6': { story: 'STORY-2' }, 'FEAT-7': { story: 'STORY-3' }, 'STORY-2': { go: '', size: '', waits: '- [STORY-3](/tickets/STORY-3), for its map' } });
  project.git('switch', '-q', '-c', 'story-3');
  project.commit({ [at('FEAT-7')]: page('FEAT-7', { story: 'STORY-3', body: DONE }) });
  project.git('switch', '-q', 'main');
  assert.deepEqual(order(), []);
});
