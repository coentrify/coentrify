// The cases of the Lesson Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const START = '2026-12-07T13:00:00Z';
const LATER = '2026-12-07T14:00:00Z';
const LESSON = 'Done.\n\nLearned: 80. Judging the door in its frame would have made it 90, now in docs/design/door.md';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const user = (timestamp, content, origin = { kind: 'human' }) => ({ type: 'user', timestamp, origin, message: { role: 'user', content } });
const assistant = (timestamp, text) => ({ type: 'assistant', timestamp, message: { role: 'assistant', content: [{ type: 'text', text }] } });
const failure = (timestamp) => ({ type: 'user', timestamp, message: { role: 'user', content: [{ type: 'tool_result', is_error: true, content: 'no' }] } });

// A project with work committed at the moments given, and the hook run on a transcript and its last reply.
function stop(reply, { work = ['2026-12-07 13:30'], files = { 'src/door.js': 'open' }, transcript = [user(START, 'Make a door')], active = false, field = true } = {}) {
  project = new Project();
  project.commitAt('2026-12-07 12:00', { 'readme.md': 'before' });
  work.forEach((moment, index) => {
    project.commitAt(moment, Object.fromEntries(Object.entries(files).map(([path, content]) => [path, `${content} ${index}`])));
  });
  const lines = [...transcript, assistant('2026-12-07T15:00:00Z', reply)];
  project.write('.git/transcript.jsonl', `${lines.map((entry) => JSON.stringify(entry)).join('\n')}\n`);
  const input = { stop_hook_active: active, cwd: project.root, transcript_path: join(project.root, '.git', 'transcript.jsonl') };
  return project.hook('lesson-check.mjs', JSON.stringify(field ? { ...input, last_assistant_message: reply } : input));
}

test('committed work with no lesson refuses, with the questions and what code counted', () => {
  const result = stop('The door opens.', { transcript: [user(START, 'Make a door'), failure(START), failure(START), user(START, 'No, the other way')] });
  assert.equal(result.status, 2);
  assert.match(result.output, /1 commit, 2 messages of the director's and 2 tool calls that failed/);
  assert.match(result.output, /How did it go, from 0 to 100\? What would have made it ten points higher\?.*work-ends-with-a-look-back\.md/s);
});

test('a lesson that names what changed passes, by a path, a link or a ticket', () => {
  assert.equal(stop(LESSON).status, 0);
  for (const change of ['the taste for doors, [Doors](docs/design/taste.md)', 'the hinge has no check, HEAL-12']) {
    project.remove();
    assert.equal(stop(`Done.\n\n**Learned:** 70. ${change}`).status, 0, change);
  }
});

test('a lesson that names no change refuses', () => {
  assert.equal(stop('Learned: 80. I will be more careful next time').status, 2);
});

test('no change passes with a reason, and refuses without one', () => {
  assert.equal(stop('Learned: 95. A finer grain. No change: the grain suits this door alone').status, 0);
  project.remove();
  assert.equal(stop('Learned: 95. No change.').status, 2);
});

test('a lesson with no score refuses, and a digit in the path is no score', () => {
  assert.equal(stop('Learned: judge it in its frame, now in docs/design/door-2.md').status, 2);
});

test('after three look backs, the failed calls stand beside the usual number', () => {
  const past = [1, 3, 2].flatMap((failed) => [...Array.from({ length: failed }, () => failure(START)), assistant(START, LESSON)]);
  const result = stop('The door opens.', { transcript: [user(START, 'Make a door'), ...past, failure(LATER)], work: ['2026-12-07 14:30'] });
  assert.match(result.output, /1 tool call that failed, where 2 is usual here/);
});

test('a turn with no commit since the start or the last lesson passes', () => {
  assert.equal(stop('The door is oak.', { work: [] }).status, 0);
  project.remove();
  assert.equal(stop('The door is oak.', { transcript: [user(START, 'Make a door'), assistant(LATER, LESSON), user(LATER, 'Which wood?')] }).status, 0);
});

test('work after the last lesson refuses, and counts from there', () => {
  const transcript = [user(START, 'Make a door'), failure(START), assistant(LATER, LESSON), user(LATER, 'Now a window')];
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

test('without the field, the hook reads the last reply in the transcript', () => {
  assert.equal(stop(LESSON, { field: false }).status, 0);
  project.remove();
  assert.equal(stop('The door opens.', { field: false }).status, 2);
});

test('a folder with no commit and a transcript that is missing pass', () => {
  project = new Project();
  const input = { stop_hook_active: false, cwd: project.root, transcript_path: join(project.root, 'none.jsonl'), last_assistant_message: 'Hello.' };
  assert.equal(project.hook('lesson-check.mjs', JSON.stringify(input)).status, 0);
  project.write('.git/one.jsonl', `${JSON.stringify(user(START, 'Hello'))}\n`);
  const result = project.hook('lesson-check.mjs', JSON.stringify({ ...input, transcript_path: join(project.root, '.git', 'one.jsonl') }));
  assert.equal(result.status, 0, result.output);
});
