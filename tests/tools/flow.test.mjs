// The cases of the Flow spec, run against the base scripts by hand and through the hooks.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const GO = '2026-10-23#1200';
const DONE = '## Done\n\n### Proof\n\n- [It works](/settings)\n';
const SHOWN = `${DONE}\n### For The Director\n\nWhich emblem? A, B or C.\n`;
const REFUSED = 2;

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const at = (id, folder = 'features') => `docs/development/${folder}/${id.toLowerCase()}-a-name.md`;
const page = (id, { waits = '`-`', body = '', size = 'small', ...fields } = {}) =>
  ['---', `id: ${id}`, `size: ${size}`, ...Object.entries(fields).filter(([name]) => name !== 'folder').map(([name, value]) => `${name}: ${value}`), '---', '', `# Name Of ${id}`, '', '## Depends On', '', waits, '', body, ''].join('\n');
const pagesOf = (tickets) => Object.fromEntries(Object.entries(tickets).map(([id, options]) => [at(id, options.folder), page(id, options)]));
function setUp(tickets, settings = {}) {
  project = new Project({ workflow: 'flow', ...settings });
  project.commit(pagesOf(tickets));
}
function run(script) {
  const { status, output } = project.run(script);
  assert.equal(status, 0, output);
  return output;
}
const next = () => run('next-work.mjs');
const order = () => [...next().matchAll(/^\d+\. ([A-Z]+-\d+)/gm)].map((match) => match[1]);
const launch = (prompt) => project.hook('ready-work-gate.mjs', JSON.stringify({ tool_input: { name: 'builder-9', prompt } }), 'hook');

test('the go of an ask reaches every ticket under it, and a ticket waits on what is under it', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1' }, 'FEAT-3': { parent: 'FEAT-2' }, 'FEAT-4': {} });
  assert.deepEqual(order(), ['FEAT-3']);
  assert.match(next(), /Held back:\n- FEAT-1: waits on FEAT-2\n- FEAT-2: waits on FEAT-3/);
});

test('a ticket comes free by itself once everything under it is done, up to the ask', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1' }, 'FEAT-3': { parent: 'FEAT-2', folder: 'archive/features', body: DONE } });
  assert.deepEqual(order(), ['FEAT-2']);
  project.commit(pagesOf({ 'FEAT-2': { parent: 'FEAT-1', body: DONE } }));
  assert.deepEqual(order(), ['FEAT-1']);
});

test('a part that landed before the Proof existed is over, and holds nothing up', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1', agent: 'builder-1', body: '## Done\n\n- The bell rings.' } }, { builders: 1 });
  assert.deepEqual(order(), ['FEAT-1']);
  assert.equal(launch('You are builder-9. Build FEAT-1 on the branch feat-1.').status, 0);
});

test('a dropped ticket in the archive holds nothing up', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1', folder: 'archive/features' } });
  assert.deepEqual(order(), ['FEAT-1']);
});

test('the parts of one ask that wait on nothing are in line together, the one that sets the most free first', () => {
  setUp({
    'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1' }, 'FEAT-3': { parent: 'FEAT-1' },
    'FEAT-4': { parent: 'FEAT-1', waits: '- [FEAT-3](/tickets/FEAT-3)' }, 'FEAT-5': { parent: 'FEAT-1', waits: '- [FEAT-3](/tickets/FEAT-3)' },
  });
  assert.deepEqual(order(), ['FEAT-3', 'FEAT-2']);
});

test('a ticket takes the priority of what it stands under, and its own goes first', () => {
  setUp({ 'FEAT-1': { go: GO, priority: 'high' }, 'FEAT-2': { parent: 'FEAT-1' }, 'FEAT-3': { parent: 'FEAT-1', priority: 'low' }, 'FEAT-4': { go: '2026-10-20#0900' } });
  assert.deepEqual(order(), ['FEAT-2', 'FEAT-4', 'FEAT-3']);
});

test('a part counts the days its ask was asked for', () => {
  const asked = '## Source\n\n- [One](/records/log/2026-10-22#0900)\n- [Two](/records/log/2026-10-24#1100)\n';
  setUp({ 'FEAT-1': { go: '2026-10-20#0900' }, 'FEAT-2': { go: '2026-10-22#0900', body: asked }, 'FEAT-3': { parent: 'FEAT-2' } });
  const output = run('next-work.mjs');
  assert.match(output, /1\. FEAT-3 - asked on 2 days\n2\. FEAT-1$/m);
});

test('an ask that has begun is finished before a new one', () => {
  setUp({ 'FEAT-1': { go: '2026-10-20#0900' }, 'FEAT-2': { go: GO }, 'FEAT-3': { parent: 'FEAT-2', body: DONE }, 'FEAT-4': { parent: 'FEAT-2' } });
  assert.deepEqual(order(), ['FEAT-4', 'FEAT-1']);
});

test('--free on the flow names the free places and what is ready', () => {
  setUp({ 'FEAT-1': { go: GO, agent: 'builder-1' }, 'FEAT-2': { go: GO }, 'FEAT-3': { parent: 'FEAT-2' } });
  assert.match(project.run('next-work.mjs', '--free').output, /^2 of 3 builder places are free, and next in line:\n1\. FEAT-3\n$/);
});

test('options hold what rests on them until the director has picked', () => {
  const waits = '- [FEAT-2](/tickets/FEAT-2)';
  setUp({ 'FEAT-1': { go: GO, waits }, 'FEAT-2': { go: GO, asks: 'pick', body: SHOWN }, 'FEAT-3': { go: GO } });
  assert.deepEqual(order(), ['FEAT-3']);
  assert.match(next(), /FEAT-1: waits on FEAT-2 \(the director\)/);
  project.commit(pagesOf({ 'FEAT-2': { go: GO, asks: 'pick', answer: '2026-10-24#0900', body: SHOWN } }));
  assert.deepEqual(order(), ['FEAT-1', 'FEAT-3']);
});

test('landed work that is only shown holds nothing up', () => {
  setUp({ 'FEAT-1': { go: GO, waits: '- [FEAT-2](/tickets/FEAT-2)' }, 'FEAT-2': { go: GO, asks: 'look', body: SHOWN } });
  assert.deepEqual(order(), ['FEAT-1']);
});

test('two tickets that wait on each other are named, and hang nothing', () => {
  setUp({ 'FEAT-1': { go: GO, waits: '- [FEAT-2](/tickets/FEAT-2)' }, 'FEAT-2': { go: GO, waits: '- [FEAT-1](/tickets/FEAT-1)' } });
  assert.deepEqual(order(), []);
  assert.match(next(), /FEAT-1: waits on FEAT-2/);
});

test('who is at work is read off the worktrees, and the work is back in line once the worktree is gone', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { go: GO } });
  project.git('worktree', 'add', '-q', '-b', 'feat-1', 'tree');
  assert.deepEqual(order(), ['FEAT-2']);
  project.git('worktree', 'remove', 'tree');
  assert.deepEqual(order(), ['FEAT-1', 'FEAT-2']);
});

test('the parts of an ask are no story, so another one starts beside the one at work', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1' }, 'FEAT-3': { parent: 'FEAT-1' } });
  project.git('worktree', 'add', '-q', '-b', 'feat-2', 'tree');
  assert.deepEqual(order(), ['FEAT-3']);
});

test('the gate starts a builder on a part whose ask has the go, on a branch named after it', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1' } });
  const { status, output } = launch('You are builder-9. Start with `git branch -m feat-2`. Build FEAT-2.');
  assert.equal(status, 0, output);
  const unnamed = launch('You are builder-9. Build FEAT-2.');
  assert.equal(unnamed.status, REFUSED);
  assert.match(unnamed.output, /git branch -m feat-2/);
});

test('the gate refuses a ticket that still waits, and one without a go above it', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1', waits: '- [FEAT-3](/tickets/FEAT-3)' }, 'FEAT-3': { parent: 'FEAT-1' }, 'FEAT-4': {} });
  const held = launch('Start with `git branch -m feat-2`. Build FEAT-2.');
  assert.equal(held.status, REFUSED);
  assert.match(held.output, /FEAT-2 waits on FEAT-3/);
  const bare = launch('Start with `git branch -m feat-4`. Build FEAT-4.');
  assert.equal(bare.status, REFUSED);
  assert.match(bare.output, /go/);
});

test('the gate counts the builders by their worktrees', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { go: GO } }, { builders: 1 });
  project.git('worktree', 'add', '-q', '-b', 'feat-1', 'tree');
  const { status, output } = launch('Start with `git branch -m feat-2`. Build FEAT-2.');
  assert.equal(status, REFUSED);
  assert.match(output, /feat-1: FEAT-1/);
});

test('an ask with parts is small once they are done, whatever its size says', () => {
  setUp({ 'FEAT-1': { go: GO, size: 'large' }, 'FEAT-2': { parent: 'FEAT-1', body: DONE }, 'FEAT-3': { go: '2026-10-24#1200', size: 'large' } });
  assert.match(next(), /1\. FEAT-1(?!.*cut it first)/);
  assert.match(next(), /2\. FEAT-3.*cut it first/);
});

const READ = '"The entry asks for one of three emblems. The door is made next and carries it. Each letter gives the door that emblem."';

test('the studio shows one entry, the one that sets the most free, and how many come after', () => {
  setUp({
    'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1', asks: 'pick', body: SHOWN, read: READ },
    'FEAT-3': { go: '2026-10-20#0900', asks: 'look', body: SHOWN }, 'FEAT-4': { go: GO, body: '## Question\n\nDay or night?', read: READ },
  });
  const output = run('studio.mjs');
  assert.match(output, /^FEAT-2 - Name Of FEAT-2 - pick\n/);
  assert.match(output, /Which emblem\? A, B or C\./);
  assert.match(output, /Sets free: FEAT-1/);
  assert.match(output, /2 more after this one/);
  assert.doesNotMatch(output, /FEAT-3|FEAT-4/);
});

test('the studio names an answer nobody worked in, and says when nothing waits', () => {
  setUp({ 'FEAT-2': { go: GO, asks: 'pick', answer: '2026-10-24#0900', body: SHOWN } });
  assert.match(run('studio.mjs'), /Nothing waits for the director\.\n\nAnswered, and still to archive: FEAT-2/);
});

test('the studio refuses an entry that shows nothing, and one that asks for something it does not know', () => {
  setUp({ 'FEAT-2': { go: GO, asks: 'pick', body: DONE }, 'FEAT-3': { go: GO, asks: 'ponder', body: SHOWN } });
  const { status, output } = project.run('studio.mjs');
  assert.equal(status, 1);
  assert.match(output, /FEAT-2.*For The Director/);
  assert.match(output, /FEAT-3.*ponder/);
});

test('the studio refuses an entry work waits for that no fresh reader has read, and asks no reader for a look', () => {
  setUp({
    'FEAT-1': { go: GO, body: '## Question\n\nDay or night?', read: '"It asks for a time of day. I cannot tell why."' },
    'FEAT-2': { go: GO, asks: 'pick', body: SHOWN }, 'FEAT-3': { go: GO, asks: 'pick', body: SHOWN, read: READ }, 'FEAT-4': { go: GO, asks: 'look', body: SHOWN },
  });
  const { status, output } = project.run('studio.mjs');
  assert.equal(status, 1);
  assert.match(output, /FEAT-1 holds work back.*"read"/);
  assert.match(output, /FEAT-2 holds work back/);
  assert.doesNotMatch(output, /FEAT-3|FEAT-4/);
});

test('the studio refuses an entry made from a version that was replaced or is gone', () => {
  const shown = { go: GO, asks: 'look', body: SHOWN };
  setUp({
    'FEAT-1': { ...shown, from: 'docs/design/header.md, docs/design/footer.md' }, 'FEAT-2': { ...shown, from: 'docs/design/old-header.md' }, 'FEAT-3': { ...shown, from: 'docs/design/gone.md' },
  });
  project.write('docs/design/header.md', '# Header\n\nThe header of every page.\n\n## History\n\nReplaced by nothing so far.\n');
  project.write('docs/design/footer.md', '# Footer\n');
  project.write('docs/design/old-header.md', '# Old Header\n\nReplaced by [Header](header.md)\n');
  const { status, output } = project.run('studio.mjs');
  assert.equal(status, 1);
  assert.match(output, /FEAT-2 was made from docs\/design\/old-header\.md, whose page says "Replaced by \[Header\]\(header\.md\)"/);
  assert.match(output, /FEAT-3 was made from docs\/design\/gone\.md, which does not exist/);
  assert.doesNotMatch(output, /FEAT-1/);
});

test('a commit takes the id of the ticket its archived tickets stand under', () => {
  setUp({ 'FEAT-2': { parent: 'FEAT-1', body: DONE } });
  project.git('mv', at('FEAT-2'), 'docs/development/feat-2-a-name.md');
  project.stage(pagesOf({ 'FEAT-2': { parent: 'FEAT-1', folder: 'archive/features', body: DONE } }));
  project.write('message', 'feat(FEAT-1): the emblem\n');
  assert.equal(project.run('ticket-id-check.mjs', 'message').status, 0);
  project.write('message', 'feat(emblem): the emblem\n');
  assert.equal(project.run('ticket-id-check.mjs', 'message').status, 1);
});

test('a new kind under an ask with its go needs its reference first, as a ticket under it or beside it', () => {
  setUp({ 'FEAT-1': { go: GO, kind: 'none' } });
  project.stage(pagesOf({ 'FEAT-2': { parent: 'FEAT-1', kind: 'emblem' } }));
  assert.equal(project.run('kind-check.mjs').status, 1);
  project.stage(pagesOf({ 'FEAT-3': { parent: 'FEAT-2', system: 'emblem' } }));
  const { status, output } = project.run('kind-check.mjs');
  assert.equal(status, 0, output);
});

test('a launch asks for no agent field, and the main session still builds nothing', () => {
  setUp({ 'FEAT-1': { go: GO } });
  assert.equal(project.hook('agent-field-reminder.mjs', JSON.stringify({ tool_input: { prompt: 'Build FEAT-1.' } })).output, '');
  const edit = JSON.stringify({ cwd: project.root, tool_input: { file_path: `${project.root}/src/header.css` } });
  assert.equal(project.hook('conductor-gate.mjs', edit).status, REFUSED);
});

test('a ticket of an open story still waits on what the story\'s page waits on', () => {
  setUp({ 'FEAT-1': { go: GO, story: 'STORY-1' }, 'FEAT-2': { go: GO, story: 'STORY-2' }, 'STORY-1': { waits: '- [STORY-2](/tickets/STORY-2), for its map' } });
  assert.deepEqual(order(), ['FEAT-2']);
  assert.match(next(), /FEAT-1: waits on STORY-2/);
  project.commit(pagesOf({ 'FEAT-2': { go: GO, story: 'STORY-2', body: DONE }, 'FEAT-3': { story: 'STORY-2' } }));
  assert.deepEqual(order(), ['FEAT-1']);
});

const batch = (tickets, name = 'feat-1') => {
  project.git('worktree', 'add', '-q', '-b', name, 'tree');
  for (const [path, content] of Object.entries(pagesOf(tickets))) {
    project.write(`tree/${path}`, content);
  }
  project.git('-C', 'tree', 'add', '-A');
  project.git('-C', 'tree', 'commit', '-q', '-m', 'feat(FEAT-1): the parts');
};
const landing = () => run('ready-work-gate.mjs');

test('the parts of an ask are built on one branch, and land once the last is done', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1' }, 'FEAT-3': { parent: 'FEAT-2' }, 'FEAT-4': { parent: 'FEAT-1' } });
  batch({ 'FEAT-3': { parent: 'FEAT-2', body: DONE } });
  assert.match(landing(), /Nothing waits to land/);
  project.git('worktree', 'remove', 'tree');
  project.git('branch', '-D', 'feat-1');
  batch({ 'FEAT-1': { go: GO, body: DONE }, 'FEAT-2': { parent: 'FEAT-1', body: DONE }, 'FEAT-3': { parent: 'FEAT-2', body: DONE }, 'FEAT-4': { parent: 'FEAT-1', body: DONE } });
  assert.match(landing(), /feat-1: FEAT-1, FEAT-2, FEAT-3, FEAT-4/);
});

test('a part lands before the rest where another ask waits on it, or the director has to pick', () => {
  const tickets = { 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1' }, 'FEAT-3': { parent: 'FEAT-1' }, 'FEAT-5': { go: GO } };
  setUp({ ...tickets, 'FEAT-5': { go: GO, waits: '- [FEAT-2](/tickets/FEAT-2)' } });
  batch({ 'FEAT-2': { parent: 'FEAT-1', body: DONE } });
  assert.match(landing(), /feat-1: FEAT-2/);
  project.remove();
  setUp(tickets);
  batch({ 'FEAT-2': { parent: 'FEAT-1', asks: 'pick', body: SHOWN } });
  assert.match(landing(), /feat-1: FEAT-2/);
});

test('a next builder goes on with the batch on its branch', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1' }, 'FEAT-3': { parent: 'FEAT-1' } }, { builders: 1 });
  batch({ 'FEAT-2': { parent: 'FEAT-1', body: DONE } });
  const { status, output } = launch('You are builder-9. Go on in the worktree on the branch feat-1, with FEAT-1.');
  assert.equal(status, 0, output);
});

test('what the director said is committed by itself at once', () => {
  setUp({}, { records: ['log', 'activity'] });
  project.stage({ 'docs/records/log/2026-12-20.md': '# 2026-12-20\n' });
  assert.equal(project.message('log-alone-check.mjs', 'docs(log): the clock tower\n').status, 0);
});

test('the plan reaches every part under an ask it names, and a stop on an ask holds every part of it', () => {
  setUp({ 'FEAT-1': { go: GO }, 'FEAT-2': { parent: 'FEAT-1', body: DONE }, 'FEAT-3': { parent: 'FEAT-1' }, 'FEAT-4': { go: GO }, 'FEAT-5': { parent: 'FEAT-4' } });
  assert.deepEqual(order(), ['FEAT-3', 'FEAT-5']);
  const entry = '([15:00](/records/log/2026-10-20#1500))';
  const plan = (parts, stop) => ({ 'docs/development/plan.md': `# Plan\n\n## What Goes Now\n\n${entry}\n\n${parts}\n\n## What Does Not Start\n\n${stop}\n` });
  project.commit(plan('1. The loop: [FEAT-4](/tickets/FEAT-4)', '-'));
  assert.deepEqual(order(), ['FEAT-5']);
  assert.equal(launch('Build FEAT-3 on feat-3.').status, 2);
  project.commit(plan('1. The loop: FEAT-4\n2. The rest of the line', '-'));
  assert.deepEqual(order(), ['FEAT-5', 'FEAT-3']);
  project.commit(plan('1. The rest of the line', `- No town yet: FEAT-4 ${entry}`));
  assert.deepEqual(order(), ['FEAT-3']);
});
