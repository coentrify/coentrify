// The cases of the Next Work spec, run against the base script by hand and through the Ready Work Gate.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync } from 'node:fs';
import { join } from 'node:path';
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

const launch = (prompt) => project.hook('ready-work-gate.mjs', JSON.stringify({ tool_input: { description: 'builder', prompt } }), 'hook');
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

const asked = (...entries) => `## Source\n\n${entries.map((entry) => `- [The entry](/records/log/${entry})`).join('\n')}`;

test('of one priority, the ticket asked for on more days comes before the oldest go, and says so', () => {
  setUp({
    'FEAT-1': { go: '2026-10-20#0900', body: asked('2026-10-20#0900') },
    'FEAT-2': { go: '2026-10-22#0900', body: asked('2026-10-22#0900', '2026-10-24#1100', '2026-10-27#1530') },
    'FEAT-3': { go: '2026-10-25#0900', priority: 'high' },
  });
  assert.deepEqual(order(), ['FEAT-3', 'FEAT-2', 'FEAT-1']);
  assert.match(next(), /FEAT-2 - asked on 3 days/);
  assert.doesNotMatch(next(), /FEAT-1 - asked/);
});

test('two asks on one day count once, and an entry named outside the Source counts for nothing', () => {
  setUp({
    'FEAT-1': { go: '2026-10-20#0900' },
    'FEAT-2': { go: '2026-10-22#0900', body: `## Context\n\n[An older talk](/records/log/2026-10-01#0900)\n\n${asked('2026-10-22#0900', '2026-10-22#1700')}` },
  });
  assert.deepEqual(order(), ['FEAT-1', 'FEAT-2']);
  assert.doesNotMatch(next(), /asked on/);
});

test('a story stands by the ticket of it that was asked for on the most days', () => {
  setUp({
    'FEAT-1': { go: '2026-10-20#0900' },
    'FEAT-2': { story: 'STORY-1', go: '2026-10-22#0900', body: asked('2026-10-22#0900', '2026-10-24#1100') }, 'FEAT-3': { story: 'STORY-1', go: '2026-10-22#0900' },
  });
  assert.deepEqual(order(), ['STORY-1', 'FEAT-1']);
  assert.match(next(), /STORY-1 - FEAT-2, FEAT-3 - asked on 2 days/);
});

test('what comes back after it was done is listed apart, until its rework is done too', () => {
  setUp({ 'FEAT-1': { body: DONE }, 'BUG-2': { rework: 'FEAT-1' }, 'BUG-3': { rework: 'FEAT-1', go: '' }, 'FEAT-4': { body: DONE }, 'BUG-5': { rework: 'FEAT-4', body: DONE } });
  assert.match(next(), /Came back after it was done:\n- FEAT-1: BUG-2, BUG-3$/m);
  assert.doesNotMatch(next(), /FEAT-4/);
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

const WAITS = { go: '', size: '', waits: '- [STORY-3](/tickets/STORY-3), for its map' };

test('a story held back is named with what it waits on and what stands behind it', () => {
  setUp({ 'FEAT-5': { story: 'STORY-2' }, 'FEAT-6': { story: 'STORY-2' }, 'FEAT-7': { story: 'STORY-3', agent: 'builder-1' }, 'STORY-2': WAITS });
  assert.deepEqual(order(), []);
  assert.match(next(), /Held back:\n- STORY-2, 2 tickets: waits on STORY-3 \(FEAT-7\)/);
  assert.doesNotMatch(next(), /nothing with its go/i);
});

test('a ticket without a go holds nothing up once the story waited on gave something, and a story that gave nothing holds', () => {
  setUp({ 'FEAT-6': { story: 'STORY-2' }, 'FEAT-7': { story: 'STORY-3', body: DONE }, 'FEAT-8': { story: 'STORY-3', go: '' }, 'STORY-2': WAITS });
  assert.deepEqual(order(), ['STORY-2']);
  assert.doesNotMatch(next(), /held back/i);
  project.remove();
  setUp({ 'FEAT-6': { story: 'STORY-2' }, 'FEAT-8': { story: 'STORY-3', go: '' }, 'STORY-2': WAITS });
  assert.deepEqual(order(), []);
  assert.match(next(), /STORY-2, 1 ticket: waits on STORY-3 \(nothing finished yet\)/);
});

test('a story, and a ticket outside a story, can wait on one ticket alone', () => {
  const pages = (body) => ({
    'FEAT-6': { story: 'STORY-2' }, 'STORY-2': { ...WAITS, waits: '- [FEAT-7](/tickets/FEAT-7), for its map' }, 'FEAT-9': { waits: '- [FEAT-7](/tickets/FEAT-7), for its map' },
    'FEAT-7': { story: 'STORY-3', body, go: '2026-10-25#1000' }, 'FEAT-8': { story: 'STORY-3', agent: 'builder-1' },
  });
  setUp(pages(''));
  assert.deepEqual(order(), []);
  assert.match(next(), /STORY-2, 1 ticket: waits on FEAT-7\n- FEAT-9: waits on FEAT-7/);
  project.remove();
  setUp(pages(DONE));
  assert.deepEqual(order(), ['FEAT-9', 'STORY-2']);
});

test('finished work that waits to land stands above the line, with its branch', () => {
  setUp({ 'FEAT-1': { story: 'STORY-1' }, 'FEAT-2': { story: 'STORY-1' } });
  project.git('switch', '-q', '-c', 'story-1');
  project.commit({ [at('FEAT-1')]: page('FEAT-1', { story: 'STORY-1', body: DONE }) });
  project.git('switch', '-q', 'main');
  assert.match(next(), /^Lands first:\n- story-1: FEAT-1\n\n1\. STORY-1 - FEAT-2/);
});

test('a ticket begun on a branch by an agent that is gone says where its work stands', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {}, 'FEAT-20': {} });
  project.git('switch', '-q', '-c', 'the-map');
  project.write('src/map.txt', 'half');
  project.git('add', '-A');
  project.git('commit', '-q', '-m', 'feat(FEAT-2): half a map');
  project.git('switch', '-q', 'main');
  assert.match(next(), /FEAT-2 - begun on the-map/);
  assert.equal(next().match(/begun on/g).length, 1);
});

// A grown project: 80 tickets wait, and 400 branches each left the trunk at a commit of its own. The first ten finish a ticket.
function grow() {
  setUp(Object.fromEntries(Array.from({ length: 80 }, (_, index) => [`FEAT-${index + 1}`, { go: `2026-10-23#${1000 + index}` }])));
  const mark = (name) => `commit refs/heads/${name}\ncommitter Test <test@example.com> 1800000000 +0000\ndata 1\nx\n`;
  const file = (path, text) => `M 100644 inline ${path}\ndata ${Buffer.byteLength(text)}\n${text}\n`;
  const start = project.git('rev-parse', 'main').trim();
  let stream = '';
  for (let index = 1; index <= 400; index += 1) {
    stream += `${mark('main')}${index === 1 ? `from ${start}\n` : ''}${file(`${FOLDER}/note-${index}.md`, `# Note ${index}\n`)}`;
    stream += `${mark(`branch-${index}`)}from refs/heads/main\n${index <= 10 ? file(at(`FEAT-${index}`), page(`FEAT-${index}`, { body: DONE })) : file('src/a.txt', `${index}`)}`;
  }
  const { status, stderr } = spawnSync('git', ['fast-import', '--quiet', '--force'], { cwd: project.root, input: stream, encoding: 'utf8' });
  assert.equal(status, 0, stderr);
  project.git('reset', '-q', '--hard');
}

const LIMIT = 5000;
const timed = (run) => {
  project.limit = LIMIT;
  const start = Date.now();
  const result = run();
  assert.ok(Date.now() - start < LIMIT, `${Date.now() - start} ms`);
  return result;
};

test('four hundred branches change neither the line nor the wait for it, by hand and in the gate', () => {
  grow();
  assert.deepEqual(timed(order), Array.from({ length: 70 }, (_, index) => `FEAT-${index + 11}`));
  const { status, output } = timed(() => launch('Build FEAT-11.'));
  assert.equal(status, 2);
  assert.match(output, /branch-1: FEAT-1\n.*branch-10: FEAT-10\n/s);
});

test('a ticket moved to another folder on its branch is still finished there', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {} });
  project.git('switch', '-q', '-c', 'feature');
  project.commit({ 'docs/development/archive/old/feat-1.md': page('FEAT-1', { body: DONE }) });
  project.git('switch', '-q', 'main');
  assert.deepEqual(order(), ['FEAT-2']);
});

test('a reading that takes long says what it reads, and a short one says nothing', () => {
  setUp({ 'FEAT-1': {} });
  assert.doesNotMatch(next(), /still reading/i);
  const real = spawnSync('which', ['git'], { encoding: 'utf8' }).stdout.trim();
  project.write('bin/git', `#!/bin/sh\n[ "$1" = cat-file ] && sleep 1.2\nexec ${real} "$@"\n`);
  chmodSync(join(project.root, 'bin/git'), 0o755);
  const { status, output } = project.within({ PATH: `${join(project.root, 'bin')}:${process.env.PATH}` }, 'next-work.mjs', '');
  assert.equal(status, 0, output);
  assert.match(output, /still reading the tickets of 1 branch/i);
  assert.match(output, /1\. FEAT-1/);
});

test('a ticket in the archive is out of the line, also one from before the Proof', () => {
  setUp({ 'FEAT-2': {} });
  project.commit({ 'docs/development/archive/debt/debt-1.md': page('DEBT-1', { go: '2026-10-01#0900', body: '## Done\n\n- It works' }) });
  assert.deepEqual(order(), ['FEAT-2']);
});

test('a commit that only files a page begins no feature, and one of a ticket whose work is a page does', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {}, 'BUG-3': {}, 'SPIKE-4': {} });
  project.git('switch', '-q', '-c', 'the-map');
  for (const subject of ['docs(FEAT-1): filed with its go', 'docs(BUG-3): the steps', 'docs(SPIKE-4): what the map holds', 'feat(FEAT-2): half a map']) {
    project.git('commit', '-q', '--allow-empty', '-m', subject);
  }
  project.git('switch', '-q', 'main');
  assert.match(next(), /FEAT-2 - begun on the-map/);
  assert.match(next(), /SPIKE-4 - begun on the-map/);
  assert.equal(next().match(/begun on/g).length, 2);
});

test('a commit whose subject stands on the trunk too begins nothing', () => {
  setUp({ 'FEAT-2': {} });
  project.git('switch', '-q', '-c', 'the-map');
  project.git('commit', '-q', '--allow-empty', '-m', 'feat(FEAT-2): half a map');
  project.git('switch', '-q', 'main');
  assert.match(next(), /begun on the-map/);
  project.write('src/map.txt', 'half');
  project.git('add', '-A');
  project.git('commit', '-q', '-m', 'feat(FEAT-2): half a map');
  assert.doesNotMatch(next(), /begun on/);
});

test('a ticket that landed before the Proof is out of the line outside the archive too, and frees what waits on it', () => {
  setUp({
    'FEAT-1': { story: 'STORY-1', body: '## Done\n\n- The button saves.' },
    'FEAT-2': { waits: '- FEAT-1' },
  });
  assert.deepEqual(order(), ['FEAT-2']);
});

const free = () => {
  const { status, output } = project.run('next-work.mjs', '--free');
  assert.equal(status, 0, output);
  return output.trim();
};

test('with one builder at work, --free names two free places and the two tickets that could take them', () => {
  setUp({ 'FEAT-1': { agent: 'builder-1' }, 'FEAT-2': {}, 'FEAT-3': {}, 'FEAT-4': {} }, { builders: 3 });
  assert.match(free(), /^2 of 3 builder places are free/);
  assert.deepEqual([...free().matchAll(/^\d+\. (\S+)/gm)].map((match) => match[1]), ['FEAT-2', 'FEAT-3']);
});

test('--free prints nothing with every place taken, with nothing ready, and while finished work waits to land', () => {
  setUp({ 'FEAT-1': { agent: 'builder-1' }, 'FEAT-2': { agent: 'builder-2' }, 'FEAT-3': { agent: 'builder-3' }, 'FEAT-4': {} });
  assert.equal(free(), '');
  project.remove();
  setUp({ 'FEAT-1': { agent: 'builder-1' } });
  assert.equal(free(), '');
  project.remove();
  setUp({ 'FEAT-1': {}, 'FEAT-2': {} });
  assert.match(free(), /FEAT-1/);
  project.git('switch', '-q', '-c', 'feat-1', 'main');
  project.commit({ [at('FEAT-1')]: page('FEAT-1', { body: DONE }) });
  project.git('switch', '-q', 'main');
  assert.equal(free(), '');
});

test('one builder with two tickets takes one place, and one place left reads as one', () => {
  setUp({ 'FEAT-1': { agent: 'builder-1' }, 'FEAT-2': { agent: 'builder-1' }, 'FEAT-3': {} }, { builders: 2 });
  assert.match(free(), /^1 of 2 builder places is free/);
});

const PLAN = 'docs/development/plan.md';
const ENTRY = 'From [the entry](/records/log/2026-10-20#1500).';
const plan = (parts, { entry = ENTRY, stops = ['-'] } = {}) => ({ [PLAN]: `# Plan\n\n## What Goes Now\n\n${entry}\n\n${parts.map((part, index) => `${index + 1}. ${part}`).join('\n')}\n\n## What Does Not Start\n\n${stops.join('\n')}\n\n## Promised\n\n- FEAT-99 by hand\n` });
const parent = (id, epic) => `---\nid: ${id}\n${epic ? `epic: ${epic}\n` : ''}---\n\n# Name Of ${id}\n`;

test('the plan holds the line to its parts, in its order, before a begun story and a high priority, and after a now', () => {
  setUp({
    'FEAT-1': { story: 'STORY-1', body: DONE }, 'FEAT-2': { story: 'STORY-1' }, 'FEAT-3': { priority: 'high' },
    'FEAT-4': { go: '2026-10-24#0900' }, 'FEAT-5': { story: 'STORY-5', go: '2026-10-25#0900' }, 'FEAT-6': { story: 'STORY-6', go: '2026-10-26#0900' },
    'HEAL-7': { priority: 'now, main is red' }, 'FEAT-8': { story: 'STORY-8' }, 'FEAT-9': { story: 'STORY-8' },
  });
  assert.deepEqual(order(), ['HEAL-7', 'STORY-1', 'FEAT-3', 'STORY-8', 'FEAT-4', 'STORY-5', 'STORY-6'], 'with no plan');
  const parts = ['The loop: [STORY-6](/stories/STORY-6)', 'The jars: EPIC-2, [FEAT-4](/tickets/FEAT-4), FEAT-9'];
  project.commit({ ...plan(parts), [at('STORY-5')]: parent('STORY-5', 'EPIC-2') });
  assert.deepEqual(order(), ['HEAL-7', 'STORY-6', 'STORY-8', 'FEAT-4', 'STORY-5']);
  assert.match(next(), /STORY-6 - for: The loop.*\n.*STORY-8 - for: The jars - FEAT-9\n.*FEAT-4 - for: The jars/);
  assert.match(next(), /3 tickets with their go stand outside the plan/);
  project.commit(plan([...parts, 'The rest of the line']));
  assert.deepEqual(order(), ['HEAL-7', 'STORY-6', 'STORY-8', 'FEAT-4', 'STORY-5', 'STORY-1', 'FEAT-3']);
  assert.doesNotMatch(next(), /outside the plan/);
});

test('a plan that names no log entry holds nothing, and the list says so', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': { go: '2026-10-24#0900' } });
  project.commit(plan(['The loop: FEAT-2'], { entry: 'What matters most.' }));
  assert.deepEqual(order(), ['FEAT-1', 'FEAT-2']);
  assert.match(next(), /What Goes Now.*names no log entry/);
});

test('a list of what is built, under the same name in an older project, holds nothing', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {} });
  project.commit({ [PLAN]: '# Plan\n\n## Builder 1\n\n1. FEAT-2\n' });
  assert.deepEqual(order(), ['FEAT-1', 'FEAT-2']);
  assert.doesNotMatch(next(), /plan/i);
});

test('with less of the plan ready than places free, the list names what to make ready', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {}, 'FEAT-3': { go: '' }, 'FEAT-4': { body: '## Question\n\nWhich one?' }, 'FEAT-5': { body: DONE }, 'FEAT-6': { agent: 'builder-1' } });
  project.commit(plan(['The loop: FEAT-2, FEAT-3, FEAT-4, FEAT-5, FEAT-6', 'The empty room']));
  assert.match(next(), /The plan has 1 ready for 2 free builder places\. Make ready next: FEAT-3, FEAT-4\n/);
  assert.match(next(), /The empty room names nothing that is filed/);
  project.commit(plan(['The loop: FEAT-2, FEAT-3, FEAT-4, FEAT-5, FEAT-6', 'The empty room, for resting'], { entry: `${ENTRY}\n\nThe user's journey: looping, resting.` }));
  assert.match(next(), /The empty room names nothing that is filed/, 'a part is named without the stage it serves');
  assert.match(free(), /The plan has 1 ready for 2 free builder places/);
  project.commit({ [at('FEAT-3')]: page('FEAT-3') });
  assert.doesNotMatch(next(), /Make ready next/, 'two ready for two places');
});

test('a plan with nothing left open asks for its next parts', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': { body: DONE } });
  project.commit(plan(['The loop: FEAT-2']));
  assert.deepEqual(order(), []);
  assert.match(next(), /Nothing of the plan is left open.*next parts/);
  assert.match(free(), /next parts/);
});

test('what the plan waits on goes with it, a story and a ticket alike', () => {
  setUp({
    'FEAT-1': { priority: 'high' }, 'FEAT-2': { waits: '- DEBT-3' }, 'DEBT-3': { go: '2026-10-25#0900', priority: 'low' },
    'FEAT-4': { story: 'STORY-4' }, 'FEAT-5': { story: 'STORY-5', go: '2026-10-26#0900' },
    'STORY-4': { go: '', size: '', waits: '- [STORY-5](/stories/STORY-5), for its map' },
  });
  assert.deepEqual(order(), ['FEAT-1', 'STORY-5', 'DEBT-3'], 'with no plan');
  project.commit(plan(['The loop: FEAT-2', 'The town: STORY-4']));
  assert.deepEqual(order(), ['DEBT-3', 'STORY-5']);
});

const STOP = '- No new feature until the foundation stands: `FEAT`, EPIC-4, apart from FEAT-3. The director alone ends it ([18:00](/records/log/2026-10-24#1800)).';

test('a stop holds a type and an epic out of the line, whatever else the plan says, apart from what it leaves out', () => {
  setUp({ 'FEAT-1': { priority: 'high' }, 'DEBT-2': {}, 'FEAT-3': {}, 'DEBT-4': { epic: 'EPIC-4' }, 'BUG-5': {} });
  project.commit(plan(['The foundation: FEAT-1, DEBT-2, FEAT-3, DEBT-4'], { stops: [STOP] }));
  assert.deepEqual(order(), ['DEBT-2', 'FEAT-3']);
  assert.match(next(), /Does not start:\n- No new feature until the foundation stands: DEBT-4, FEAT-1/);
  project.commit({ [PLAN]: `# Plan\n\n## What Does Not Start\n\n${STOP}\n` });
  assert.deepEqual(order(), ['BUG-5', 'DEBT-2', 'FEAT-3'], 'a stop holds with no parts written');
});

test('only words of the director later than a stop, or a red trunk, start what it holds', () => {
  setUp({
    'FEAT-1': { priority: 'now, 2026-10-24#1759' }, 'FEAT-2': { priority: 'now, 2026-10-24#1801' }, 'FEAT-3': {}, 'FEAT-4': { priority: 'now, main is red' }, 'FEAT-5': { priority: 'now' },
  });
  project.commit(plan(['The rest of the line'], { stops: [STOP] }));
  assert.deepEqual(order().toSorted(), ['FEAT-2', 'FEAT-3', 'FEAT-4']);
});

test('a builder starts on nothing outside the plan, on nothing it stops, and on the rest of the line last', () => {
  setUp({ 'FEAT-1': {}, 'DEBT-2': {}, 'BUG-3': { priority: 'now, main is red' }, 'DEBT-4': { agent: 'builder-7' } });
  project.commit(plan(['The foundation: DEBT-2']));
  const outside = launch('Build FEAT-1.');
  assert.equal(outside.status, 2);
  assert.match(outside.output, /FEAT-1 is not in the plan.*DEBT-2.*priority: now/s);
  assert.equal(launch('Build DEBT-4.').status, 2, 'a page that names an agent starts nothing');
  for (const fine of ['DEBT-2', 'BUG-3']) {
    assert.equal(launch(`Build ${fine}.`).status, 0, fine);
  }
  project.commit(plan(['The foundation: DEBT-2', 'The rest of the line']));
  assert.match(launch('Build FEAT-1.').output, /DEBT-2.*agent/s);
  project.commit({ [at('DEBT-2')]: page('DEBT-2', { agent: 'builder-1' }) });
  assert.equal(launch('Build FEAT-1.').status, 0);
  project.commit(plan(['The rest of the line'], { stops: [STOP] }));
  const stopped = launch('Build FEAT-1.');
  assert.equal(stopped.status, 2);
  assert.match(stopped.output, /FEAT-1 does not start.*No new feature until the foundation stands.*director/s);
});

test('no line names work outside the plan, and the free places say so where nothing of the plan is ready', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': { agent: 'builder-1' }, 'FEAT-3': {} });
  project.commit(plan(['The loop: FEAT-2']));
  assert.match(free(), /^Nothing of the plan is ready for the 2 free builder places\.$/);
  assert.match(next(), /2 tickets with their go stand outside the plan/);
  assert.doesNotMatch(`${free()}${next()}`, /FEAT-[13]/);
  assert.match(next(), /Nothing of the plan is ready/);
});

test('a span of one prefix in the plan names every ticket from its first end to its last', () => {
  setUp({ 'FEAT-9': {}, 'FEAT-10': {}, 'FEAT-11': {}, 'FEAT-12': {}, 'FEAT-13': {}, 'BUG-12': {} });
  project.commit(plan(['The loop: [FEAT-10](/tickets/FEAT-10) to [FEAT-12](/tickets/FEAT-12)']));
  assert.deepEqual(order(), ['FEAT-10', 'FEAT-11', 'FEAT-12']);
  assert.equal(launch('Build FEAT-11.').status, 0);
  assert.equal(launch('Build FEAT-9.').status, 2);
  assert.equal(launch('Build FEAT-13.').status, 2);
  project.commit(plan(['The loop: [FEAT-12](/tickets/FEAT-12) to [FEAT-10](/tickets/FEAT-10), [FEAT-10](/tickets/FEAT-10) to [BUG-12](/tickets/BUG-12)']));
  assert.deepEqual(order(), ['BUG-12', 'FEAT-10', 'FEAT-12']);
  assert.equal(launch('Build FEAT-11.').status, 2);
});
