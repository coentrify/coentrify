// The cases of the Lesson Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const START = '2026-12-07T13:00:00Z';
const LATER = '2026-12-07T14:00:00Z';
let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const user = (timestamp, content, origin = { kind: 'human' }) => ({ type: 'user', timestamp, origin, message: { role: 'user', content } });
const assistant = (timestamp, text) => ({ type: 'assistant', timestamp, message: { role: 'assistant', content: [{ type: 'text', text }] } });
const failure = (timestamp) => ({ type: 'user', timestamp, message: { role: 'user', content: [{ type: 'tool_result', is_error: true, content: 'no' }] } });

const PAGE = 'docs/records/lessons.md';
const REPLY = 'The door opens.';
let calls = 0;

// The call of the Lesson script and its result, as the transcript holds them.
function lesson(timestamp, { output = `lesson: written in ${PAGE}.`, command = `node lesson.mjs write ${PAGE}`, failed = false } = {}) {
  calls += 1;
  return [
    { type: 'assistant', timestamp, message: { role: 'assistant', content: [{ type: 'tool_use', id: `call-${calls}`, name: 'Bash', input: { command } }] } },
    { type: 'user', timestamp, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: `call-${calls}`, is_error: failed, content: output }] } },
  ];
}

// A project with work committed at the moments given, and the hook run on a transcript and its last reply.
function stop(reply, { work = ['2026-12-07 13:30'], files = { 'src/door.js': 'open' }, transcript = [user(START, 'Make a door')], active = false } = {}) {
  project = new Project();
  project.commitAt('2026-12-07 12:00', { 'readme.md': 'before' });
  work.forEach((moment, index) => {
    project.commitAt(moment, Object.fromEntries(Object.entries(files).map(([path, content]) => [path, `${content} ${index}`])));
  });
  const lines = [...transcript, assistant('2026-12-07T15:00:00Z', reply)];
  project.write('.git/transcript.jsonl', `${lines.map((entry) => JSON.stringify(entry)).join('\n')}\n`);
  const input = { stop_hook_active: active, cwd: project.root, transcript_path: join(project.root, '.git', 'transcript.jsonl') };
  return project.hook('lesson-check.mjs', JSON.stringify({ ...input, last_assistant_message: reply }));
}

test('committed work with no lesson refuses, with the questions and what code counted', () => {
  const result = stop('The door opens.', { transcript: [user(START, 'Make a door'), failure(START), failure(START), user(START, 'No, the other way')] });
  assert.equal(result.status, 2);
  assert.match(result.output, /1 commit, 2 messages of the director's and 2 tool calls that failed/);
  assert.match(result.output, /How did it go, from 0 to 100\? What would have made it ten points higher\?.*Which question, answered before you began.*lesson\.mjs write docs\/records\/lessons\.md --kind .*--question .*work-ends-with-a-look-back-the-lesson\.md/s);
});

test('a contributor is asked for what holds beyond the project, and another project is not', () => {
  const result = stop(REPLY);
  assert.equal(result.status, 2);
  assert.doesNotMatch(result.output, /--beyond/);
  project.write('coentrify.json', JSON.stringify({ contributor: true }));
  const input = { cwd: project.root, transcript_path: join(project.root, '.git', 'transcript.jsonl') };
  assert.match(project.hook('lesson-check.mjs', JSON.stringify(input)).output, /--change .* --beyond "/);
});

test('a lesson written or judged by the script passes, whatever the reply holds', () => {
  assert.equal(stop(REPLY, { transcript: [user(START, 'Make a door'), ...lesson(LATER)] }).status, 0);
  project.remove();
  assert.equal(stop(REPLY, { transcript: [user(START, 'Make a door'), ...lesson(LATER, { command: 'npm run lesson -- write', output: `\n> game@1.0.0 lesson\n\nlesson: written in ${PAGE}.` })] }).status, 0);
  project.remove();
  assert.equal(stop(REPLY, { transcript: [user(START, 'Make a door'), ...lesson(LATER, { output: [{ type: 'text', text: `lesson: judged in ${PAGE}.` }] })] }).status, 0);
});

test('a refused call, a look at the script and a line in the reply are no look back', () => {
  for (const call of [{ output: 'lesson: --score is empty.', failed: true }, { command: 'cat lesson.mjs', output: 'console.log(`lesson: written`)' }, { command: 'ls', output: `lesson: written in ${PAGE}.` }]) {
    const result = stop('Learned: 80. Now in docs/design/door.md', { transcript: [user(START, 'Make a door'), ...lesson(LATER, call)] });
    assert.equal(result.status, 2, JSON.stringify(call));
    project.remove();
  }
});

test('a lesson open for more than a day refuses with its kind, and a judged or a new one passes', () => {
  const page = (at, verdict) => ({ 'src/door.js': 'open', [PAGE]: `# Lessons\n\n## Doors\n\n- Written: ${at}, by builder-1\n- Score: 60\n- Judged: ${verdict}\n<!--` });
  const now = new Date();
  const today = `${now.toISOString().slice(0, 10)} ${now.toISOString().slice(11, 16)}`;
  const transcript = [user(START, 'Make a door'), ...lesson(LATER)];
  const late = stop(REPLY, { transcript, files: page('2026-12-01 09:00', 'open') });
  assert.equal(late.status, 2);
  assert.match(late.output, /1 lesson waits more than a day to be judged: Doors/);
  for (const files of [page('2026-12-01 09:00', 'kept: docs/design/door.md, by conductor'), page(today, 'open')]) {
    project.remove();
    assert.equal(stop(REPLY, { transcript, files }).status, 0);
  }
  project.remove();
  assert.equal(stop(REPLY, { transcript, files: { [PAGE]: page('2026-12-01 09:00', 'open')[PAGE] } }).status, 0);
});

test('after three look backs, the failed calls stand beside the usual number', () => {
  const past = [1, 3, 2].flatMap((failed) => [...Array.from({ length: failed }, () => failure(START)), ...lesson(START)]);
  const result = stop('The door opens.', { transcript: [user(START, 'Make a door'), ...past, failure(LATER)], work: ['2026-12-07 14:30'] });
  assert.match(result.output, /1 tool call that failed, where 2 is usual here/);
});

test('a turn with no commit since the start or the last lesson passes', () => {
  assert.equal(stop('The door is oak.', { work: [] }).status, 0);
  project.remove();
  assert.equal(stop('The door is oak.', { transcript: [user(START, 'Make a door'), ...lesson(LATER), user(LATER, 'Which wood?')] }).status, 0);
});

test('work after the last lesson refuses, and counts from there', () => {
  const transcript = [user(START, 'Make a door'), failure(START), ...lesson(LATER), user(LATER, 'Now a window')];
  const result = stop('The window opens.', { work: ['2026-12-07 13:30', '2026-12-07 14:30'], transcript });
  assert.equal(result.status, 2);
  assert.match(result.output, /1 commit, 1 message of the director's and 0 tool calls that failed/);
});

test('a commit of records and development docs alone passes', () => {
  assert.equal(stop('Filed.', { files: { 'docs/records/log/2026-12-07.md': 'a', 'docs/development/tickets/FEAT-1.md': 'b' } }).status, 0);
});

test('a turn already refused passes', () => {
  assert.equal(stop('The door opens.', { active: true }).status, 0);
});

test('a folder with no commit and a transcript that is missing pass', () => {
  project = new Project();
  const input = { stop_hook_active: false, cwd: project.root, transcript_path: join(project.root, 'none.jsonl'), last_assistant_message: 'Hello.' };
  assert.equal(project.hook('lesson-check.mjs', JSON.stringify(input)).status, 0);
  project.write('.git/one.jsonl', `${JSON.stringify(user(START, 'Hello'))}\n`);
  const result = project.hook('lesson-check.mjs', JSON.stringify({ ...input, transcript_path: join(project.root, '.git', 'one.jsonl') }));
  assert.equal(result.status, 0, result.output);
});

test('pages of the docs ask only past the usual failed calls, and one other file asks at once', () => {
  const pages = Array.from({ length: 12 }, (_, index) => `2026-12-07 14:${10 + index}`);
  const docs = { 'docs/design/door.md': 'oak' };
  assert.equal(stop(REPLY, { files: docs, work: pages }).status, 0);
  project.remove();
  const past = [1, 1, 1].flatMap(() => [failure(START), ...lesson(START)]);
  const after = (failed) => stop(REPLY, { files: docs, work: pages, transcript: [user(START, 'Make a door'), ...past, ...Array.from({ length: failed }, () => failure(LATER))] });
  assert.equal(after(1).status, 0);
  project.remove();
  const rough = after(2);
  assert.equal(rough.status, 2);
  assert.match(rough.output, /2 tool calls that failed, where 1 is usual here/);
  project.remove();
  assert.equal(stop(REPLY, { files: { ...docs, 'src/door.js': 'open' } }).status, 2);
  project.remove();
  assert.equal(stop(REPLY, { files: { 'docs/design/door.js': 'open' } }).status, 2);
});
