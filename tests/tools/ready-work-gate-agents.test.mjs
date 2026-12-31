// The cases of the Ready Work Gate spec on who is started or woken, under which name, and beside which plan.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, test } from 'node:test';
import { MATCHER } from '../../tools/scripts/ready-work-gate.mjs';
import { Project } from './project.mjs';

const REFUSED = 2;
const PLAN = 'docs/development/plan.md';
const DONE = '## Done\n\n### Proof\n\n- [It works](/settings)\n';
const TRANSCRIPT = '.git/session.jsonl';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const at = (id) => `docs/development/tickets/${id.toLowerCase()}.md`;
const page = (id, { go = '2026-10-23#1200', body = '', ...fields } = {}) =>
  ['---', `id: ${id}`, ...(go ? [`go: ${go}`] : []), 'size: small', ...Object.entries(fields).map(([name, value]) => `${name}: ${value}`), '---', '', `# Name Of ${id}`, '', body, ''].join('\n');
const pagesOf = (tickets) => Object.fromEntries(Object.entries(tickets).map(([id, options]) => [at(id), page(id, options)]));
const plan = (parts, stops = ['-']) =>
  ({ [PLAN]: `# Plan\n\n## What Goes Now\n\nFrom [x](/records/log/2026-10-20#1500).\n\n${parts.map((part, index) => `${index + 1}. ${part}\n`).join('')}\n## What Does Not Start\n\n${stops.map((stop) => (stop === '-' ? stop : `- ${stop}`)).join('\n')}\n` });

function setUp(tickets, { settings = {}, files = {} } = {}) {
  project = new Project({ workflow: 'tickets', ...settings });
  project.commit({ ...pagesOf(tickets), ...files });
}

// What the harness keeps of an agent beside the session's transcript, with its mark once it has finished.
const agent = (id, description, isAtWork, more = {}) =>
  project.write(`.git/session/subagents/agent-${id}.meta.json`, JSON.stringify({ agentType: 'general-purpose', description, ...more, ...(isAtWork ? {} : { finished: true }) }));
const gate = (tool_name, tool_input, entries = []) => {
  project.write(TRANSCRIPT, entries.map((entry) => `${JSON.stringify(entry)}\n`).join(''));
  return project.hook('ready-work-gate.mjs', JSON.stringify({ tool_name, tool_use_id: 'now', transcript_path: `${project.root}/${TRANSCRIPT}`, tool_input }), 'hook');
};
const start = (name, prompt, entries) => gate('Agent', { description: name, prompt }, entries);
const message = (to, text) => gate('SendMessage', { to, summary: 'next work', message: text });
const next = (...args) => project.run('next-work.mjs', ...args).output;
function passes(result, why) {
  assert.equal(result.status, 0, `${why}: ${result.output}`);
}
function refuses(result, words) {
  assert.equal(result.status, REFUSED, result.output);
  assert.match(result.output, words);
}

test('the matcher takes a start and a message to an agent, and stands in the spec', () => {
  const matcher = new RegExp(`^(?:${MATCHER})$`);
  for (const tool of ['Agent', 'Task', 'SendMessage', 'mcp__ccd_session__start_session', 'mcp__claude-code-remote__create_session']) {
    assert.match(tool, matcher);
  }
  for (const tool of ['Bash', 'TaskStop', 'ListAgents']) {
    assert.doesNotMatch(tool, matcher);
  }
  assert.ok(readFileSync(new URL('../../tools/specs/ready-work-gate.md', import.meta.url), 'utf8').includes(`\`${MATCHER}\``));
});

test('a start is held to the plan and its stops, also on a ticket that names an agent', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {}, 'DEBT-3': {} }, { files: plan(['The loop: FEAT-1'], ['No debt until the loop stands: `DEBT` ([15:00](/records/log/2026-10-20#1500))']) });
  for (const held of [{}, { agent: 'builder-2' }]) {
    project.commit(pagesOf({ 'FEAT-2': held, 'DEBT-3': held }));
    refuses(start('builder', 'Build FEAT-2.'), /FEAT-2 is not in the plan/);
    refuses(start('builder', 'Build DEBT-3.'), /DEBT-3 does not start: .*No debt until the loop stands/);
  }
  project.commit(pagesOf({ 'FEAT-1': { agent: 'builder-3' } }));
  passes(start('builder', 'Build FEAT-1.'), 'a ticket of the plan is taken over');
  assert.doesNotMatch(next(), /outside the plan|Does not start/, 'work at a builder is left out of the list');
});

test('an entry past midnight is later than the evening before it, which stands under the same date', () => {
  const stop = (time) => plan(['The loop: BUG-9'], [`No feature: \`FEAT\` ([said](/records/log/2026-10-23#${time}))`]);
  setUp({ 'FEAT-1': { priority: 'now, 2026-10-23#0030' }, 'BUG-9': {} }, { files: stop('2300') });
  passes(start('builder', 'Build FEAT-1.'), 'asked for after the stop');
  project.commit({ ...stop('0010'), ...pagesOf({ 'FEAT-1': { priority: 'now, 2026-10-23#1655' } }) });
  refuses(start('builder', 'Build FEAT-1.'), /does not start/);
  project.commit({ [PLAN]: '# Plan\n', ...pagesOf({ 'FEAT-1': { go: '2026-10-23#0030' }, 'FEAT-2': { go: '2026-10-23#2300' }, 'FEAT-3': { go: '2026-10-23#0400' } }) });
  assert.match(next(), /FEAT-3[\s\S]*FEAT-2[\s\S]*FEAT-1/, 'the oldest go comes first');
});

test('an update of coentrify starts beside the plan while update is automatic, and never past a stop', () => {
  const files = plan(['The loop: FEAT-1']);
  const update = { 'FEAT-1': {}, 'HEAL-2': { coentrify: '0.13.0' } };
  for (const settings of [{ version: '0.12.9' }, { version: '0.12.9', update: 'automatic' }]) {
    setUp(update, { settings, files });
    passes(start('builder', 'Build HEAL-2.'), JSON.stringify(settings));
    assert.match(next(), /^1\. HEAL-2 - for: the update of coentrify\n2\. FEAT-1/);
    project.remove();
  }
  for (const settings of [{ version: '0.12.9', update: 'review' }, { version: '0.13.0' }, { version: '0.13.1' }, {}]) {
    setUp(update, { settings, files });
    refuses(start('builder', 'Build HEAL-2.'), /HEAL-2 is not in the plan/);
    project.remove();
  }
  setUp({ 'FEAT-1': {}, 'FEAT-2': { coentrify: '0.13.0' } }, { settings: { version: '0.12.9' }, files });
  refuses(start('builder', 'Build FEAT-2.'), /not in the plan/);
  project.remove();
  setUp(update, { settings: { version: '0.12.9' }, files: plan(['The loop: FEAT-1'], ['No healing today: `HEAL` ([said](/records/log/2026-10-20#1500))']) });
  refuses(start('builder', 'Build HEAL-2.'), /No healing today/);
});

test('a start takes the lowest number no other builder holds', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {}, 'FEAT-3': {} }, { settings: { builders: 9 } });
  refuses(start('builder-70', 'Build FEAT-1.'), /builder-70[\s\S]*builder-1\b[\s\S]*Agent Roles/);
  passes(start('builder-1', 'Build FEAT-1.'), 'the lowest');
  passes(start('builder', 'Build FEAT-1.'), 'a name with no number');
  refuses(gate('mcp__app__start_session', { title: 'Shop - dec 27 - builder-3', prompt: 'Build FEAT-1.' }), /builder-1\b/);
  project.commit(pagesOf({ 'FEAT-1': { agent: 'builder-1' } }));
  passes(start('builder-2', 'Build FEAT-2.'), 'the next one');
  refuses(start('builder-3', 'Build FEAT-2.'), /builder-2\b/);
  refuses(start('builder-1', 'Build FEAT-2.'), /builder-1 is at work on FEAT-1[\s\S]*builder-2\b/);
  project.commit(pagesOf({ 'FEAT-1': { agent: 'builder-1', body: DONE } }));
  passes(start('builder-1', 'Build FEAT-2.'), 'the number of a landed builder serves again');
});

test('a name written on the ticket before the start is held to the number, and begun work keeps its name', () => {
  setUp({ 'FEAT-1': { agent: 'builder-70' } });
  refuses(start('builder-70', 'Build FEAT-1.'), /builder-1\b/);
  project.git('checkout', '-q', '-b', 'builder-70/feat-1-a-bell');
  project.git('checkout', '-q', 'main');
  passes(start('builder-70', 'Build FEAT-1.'), 'its work has begun');
  passes(start('builder-1', 'Build FEAT-1.'), 'taken over under a free name');
});

test('a builder started a moment ago holds its number before its ticket says so', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {} });
  const launched = (id, name) => ({ type: 'assistant', message: { id: 'one', content: [{ type: 'tool_use', id, name: 'Agent', input: { description: name, prompt: 'Build FEAT-1.' } }] } });
  const asked = { type: 'user', message: { content: 'Build both.' } };
  passes(start('builder-2', 'Build FEAT-2.', [asked, launched('before', 'builder-1'), launched('now', 'builder-2')]), 'started in the same batch');
  refuses(start('builder-2', 'Build FEAT-2.', [launched('before', 'builder-1'), asked, launched('now', 'builder-2')]), /builder-1\b/);
  agent('a1', 'builder-1 on the bell', true);
  passes(start('builder-2', 'Build FEAT-2.'), 'at work by its record');
  agent('a1', 'builder-1 on the bell', false);
  refuses(start('builder-2', 'Build FEAT-2.'), /builder-1\b/);
});

test('a message that wakes a finished builder is held like a start', () => {
  setUp({ 'FEAT-1': {}, 'FEAT-2': {}, 'FEAT-3': { body: DONE }, 'FEAT-4': { go: '' } }, { files: plan(['The loop: FEAT-1']) });
  agent('a1', 'builder-1 on the bell', false);
  refuses(message('a1', 'Build FEAT-2 next.'), /FEAT-2 is not in the plan/);
  refuses(message('a1', 'Build FEAT-4 next.'), /FEAT-4 is filed with its go/);
  passes(message('a1', 'Build FEAT-1 next.'), 'work of the plan');
  passes(message('a1', 'Why does FEAT-3 ring twice?'), 'a question on what has landed');
  passes(message('a1', 'Which colors did you try?'), 'no ticket');
  agent('b2', 'tester-1 on the bell', false);
  passes(message('b2', 'Try FEAT-2.'), 'a tester');
  passes(message('main', 'FEAT-2 is ready.'), 'the conductor');
  agent('c3', 'the bell', false, { name: 'builder-2' });
  refuses(message('builder-2', 'You are builder-1 now.\nBuild FEAT-2.'), /FEAT-2 is not in the plan/);
  refuses(message('builder-2 [3fa9c1]', 'Build FEAT-2.'), /FEAT-2 is not in the plan/, 'the plan before the name');
  refuses(message('builder-2 [3fa9c1]', 'Build FEAT-1.'), /The lowest free name is builder-1/);
});

test('a builder at work hears about the ticket of its branch, and gets no new one the plan leaves out', () => {
  setUp({ 'FEAT-1': { agent: 'builder-1' }, 'FEAT-2': { agent: 'builder-1' }, 'FEAT-5': {}, 'FEAT-6': {} }, { settings: { builders: 1 }, files: plan(['The loop: FEAT-6']) });
  agent('a1', 'builder-1 on the bell', true);
  project.write('.git/session/subagents/agent-a1.jsonl', `${JSON.stringify({ type: 'user', message: { role: 'user', content: 'You are builder-1.\nBuild FEAT-1.' } })}\n`);
  passes(message('a1', 'FEAT-1 rings too loud.'), 'its own ticket');
  refuses(message('a1', 'Build FEAT-5 as well.'), /FEAT-5 is not in the plan/);
  refuses(message('a1', 'Build FEAT-2 as well.'), /FEAT-2 is not in the plan/, 'its page names the builder, and nothing gave it the work');
  passes(message('a1', 'FEAT-6 comes after it.'), 'a ticket of the plan');
  project.git('branch', 'builder-1/feat-5-a-badge');
  passes(message('a1', 'FEAT-5 needs a rebase.'), 'a ticket whose branch stands');
  project.write(PLAN, '# Plan\n');
  passes(message('Shop - dec 27 - builder-1', 'FEAT-1 rings too loud.'), 'a session of its own, at work by its ticket');
});

test('a woken builder takes a free name, said on the first line, and keeps its own while its ticket is open', () => {
  setUp({ 'FEAT-1': { agent: 'builder-3' }, 'FEAT-2': {}, 'FEAT-7': { body: DONE, agent: 'builder-5' } });
  agent('a5', 'builder-5 on the badge', false);
  refuses(message('a5', 'Build FEAT-2 next.'), /builder-5[\s\S]*builder-1\b[\s\S]*first line/);
  passes(message('a5', 'You are builder-1 now.\nBuild FEAT-2 next.'), 'a new name');
  refuses(message('a5', 'You are builder-3 now.\nBuild FEAT-2 next.'), /builder-3 is at work on FEAT-1/);
  agent('a3', 'builder-3 on the bell', false);
  passes(message('a3', 'Go on with FEAT-1, then FEAT-2.'), 'its own ticket is open');
  passes(message('a3', 'FEAT-2 comes after it.'), 'also where the message names the next one alone');
});

test('a builder that ended its turn halfway goes on with its own ticket while another branch waits to land', () => {
  setUp({ 'FEAT-1': { agent: 'builder-1', story: 'STORY-1' }, 'FEAT-2': {}, 'FEAT-3': { agent: 'builder-2' }, 'FEAT-4': { story: 'STORY-1' }, 'FEAT-5': { agent: 'builder-1' }, 'FEAT-6': { story: 'STORY-2' } });
  const branch = (name, files = {}) => {
    project.git('checkout', '-q', '-b', name);
    project.commit(files);
    project.git('checkout', '-q', 'main');
  };
  branch('builder-1/feat-1-a-bell');
  branch('builder-2/feat-3-a-badge', pagesOf({ 'FEAT-3': { agent: 'builder-2', body: DONE } }));
  agent('a1', 'builder-1 on the bell', false);
  passes(message('a1', 'The machine is yours, go on with FEAT-1.'), 'its own ticket');
  passes(message('a1', 'Go on with STORY-1.'), 'its story');
  passes(message('builder-1', 'Go on with FEAT-1.'), 'a session of its own');
  refuses(message('a1', 'Go on with FEAT-1, then build FEAT-2.'), /Finished work waits to land/);
  refuses(message('a1', 'Go on with FEAT-1, then build FEAT-4.'), /Finished work waits to land/, 'a second ticket of its story');
  refuses(message('a1', 'Go on with FEAT-1, then build STORY-2.'), /Finished work waits to land/, 'another story');
  refuses(message('a1', 'Build FEAT-5.'), /Finished work waits to land/, 'its page names the builder, and no branch stands');
  agent('a4', 'builder-4 on the lamp', false);
  refuses(message('a4', 'Go on with FEAT-1.'), /Finished work waits to land/, 'the ticket of another builder');
  agent('a5', 'builder-5 on the lamp', false);
  project.write('.git/session/subagents/agent-a5.jsonl', `${JSON.stringify({ type: 'user', message: { role: 'user', content: 'You are builder-1 now.\nBuild FEAT-1.' } })}\n`);
  passes(message('a5', 'Go on with FEAT-1.'), 'a builder that took a new name');
  project.git('checkout', '-q', 'builder-1/feat-1-a-bell');
  project.commit(pagesOf({ 'FEAT-1': { agent: 'builder-1', story: 'STORY-1', body: DONE } }));
  project.git('checkout', '-q', 'main');
  refuses(message('a1', 'Build FEAT-2.'), /Finished work waits to land/, 'its work has ended');
});

test('on the flow a woken builder goes on with the ticket its branch and its brief name', () => {
  setUp({}, { settings: { workflow: 'flow' }, files: { [at('FEAT-1')]: page('FEAT-1', { go: '2026-10-23#1200' }), [at('FEAT-2')]: page('FEAT-2', { go: '2026-10-23#1200' }), [at('FEAT-3')]: page('FEAT-3', { go: '2026-10-23#1200' }) } });
  project.git('checkout', '-q', '-b', 'feat-3');
  project.commit(pagesOf({ 'FEAT-3': { body: DONE } }));
  project.git('checkout', '-q', 'main');
  project.git('branch', 'feat-1');
  agent('a1', 'builder-1 on the bell', false);
  project.write('.git/session/subagents/agent-a1.jsonl', `${JSON.stringify({ type: 'user', message: { role: 'user', content: 'You are builder-1.\nBuild FEAT-1.' } })}\n`);
  passes(message('a1', 'Go on with FEAT-1.'), 'told of the ticket, and its branch stands');
  refuses(message('a1', 'Build FEAT-2.'), /Finished work waits to land/);
});
