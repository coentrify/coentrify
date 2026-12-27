// The cases of the Logged Message Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const KEEPS_LOG = { records: ['log', 'changelog'] };
const HUMAN = { kind: 'human' };

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const user = (timestamp, origin, content = 'a message') => ({ type: 'user', timestamp, origin, message: { role: 'user', content } });

// A project with a log page, a transcript of the entries given, and the hook's JSON, read in UTC.
function stop(transcript, { page, active = false, settings = KEEPS_LOG, worktree = false } = {}) {
  project = new Project(settings);
  if (page !== undefined) {
    project.write(join('docs', 'records', 'log', page.name), page.text);
  }
  project.write('transcript.jsonl', `${transcript.map((entry) => JSON.stringify(entry)).join('\n')}\n`);
  let cwd = project.root;
  if (worktree) {
    project.commit({});
    project.git('worktree', 'add', '-q', join(project.root, 'tree'));
    project.write(join('tree', 'coentrify.json'), JSON.stringify({ folders: { docs: 'docs' }, ...settings }));
    cwd = join(project.root, 'tree');
  }
  const input = { stop_hook_active: active, cwd, transcript_path: join(project.root, 'transcript.jsonl') };
  return project.hook('logged-message-check.mjs', JSON.stringify(input));
}

const PAGE = (...times) => ({ name: '2026-12-07.md', text: `# 2026-12-07 - DEV day 4\n\n${times.map((time) => `## ${time}\n\n- a message\n\nLesson: -\n`).join('\n')}` });

test('a page without the minute refuses, and names The Request Log and Log Append', () => {
  const result = stop([user('2026-12-07T13:05:00Z', HUMAN)], { page: PAGE('12:00') });
  assert.equal(result.status, 2);
  assert.match(result.output, /message of 13:05 has no entry.*request-log\.md.*log-append\.mjs/s);
});

test('a missing page refuses', () => {
  assert.equal(stop([user('2026-12-07T13:05:00Z', HUMAN)]).status, 2);
});

test('the minute passes, and so does a later heading', () => {
  assert.equal(stop([user('2026-12-07T13:05:00Z', HUMAN)], { page: PAGE('13:05') }).status, 0);
  assert.equal(stop([user('2026-12-07T13:05:00Z', HUMAN)], { page: PAGE('12:00', '13:20') }).status, 0);
});

test('a message before 04:00 counts toward the DEV day before, past midnight on its page', () => {
  assert.equal(stop([user('2026-12-08T01:10:00Z', HUMAN)], { page: PAGE('23:00', '01:10') }).status, 0);
  assert.equal(stop([user('2026-12-08T01:10:00Z', HUMAN)], { page: PAGE('23:00') }).status, 2);
  assert.equal(stop([user('2026-12-08T01:10:00Z', HUMAN)], { page: { ...PAGE('01:10'), name: '2026-12-08.md' } }).status, 2);
});

test('a turn already refused passes', () => {
  assert.equal(stop([user('2026-12-07T13:05:00Z', HUMAN)], { active: true }).status, 0);
});

test('messages of other sessions and notifications are no message of the director', () => {
  const transcript = [
    user('2026-12-07T13:05:00Z', HUMAN),
    user('2026-12-07T13:30:00Z', { kind: 'peer', from: 'another session' }),
    user('2026-12-07T13:40:00Z', { kind: 'task-notification' }),
    user('2026-12-07T13:45:00Z', undefined, [{ type: 'tool_result', content: 'done' }]),
  ];
  assert.equal(stop(transcript, { page: PAGE('13:05') }).status, 0);
  assert.equal(stop([user('2026-12-07T13:40:00Z', { kind: 'peer' })]).status, 0);
});

test('a transcript without the origin field passes', () => {
  assert.equal(stop([user('2026-12-07T13:05:00Z', undefined)]).status, 0);
});

test('a linked worktree reads the main checkout\'s log: a page without the minute refuses, and one with it passes', () => {
  assert.equal(stop([user('2026-12-07T13:05:00Z', HUMAN)], { worktree: true, page: PAGE('12:00') }).status, 2);
  assert.equal(stop([user('2026-12-07T13:05:00Z', HUMAN)], { worktree: true, page: PAGE('13:05') }).status, 0);
});

test('a linked worktree whose main checkout holds no coentrify.json passes', () => {
  project = new Project(KEEPS_LOG);
  project.commit({});
  project.git('worktree', 'add', '-q', join(project.root, 'tree'));
  project.write(join('tree', 'coentrify.json'), JSON.stringify({ folders: { docs: 'docs' }, ...KEEPS_LOG }));
  project.write('transcript.jsonl', `${JSON.stringify(user('2026-12-07T13:05:00Z', HUMAN))}\n`);
  rmSync(join(project.root, 'coentrify.json'));
  const input = { stop_hook_active: false, cwd: join(project.root, 'tree'), transcript_path: join(project.root, 'transcript.jsonl') };
  assert.equal(project.hook('logged-message-check.mjs', JSON.stringify(input)).status, 0);
});

test('an entry of system reminders alone, or a shell command typed into the chat, leaves the message before it the latest', () => {
  const transcript = [
    user('2026-12-07T13:05:00Z', HUMAN, 'the clock is missing'),
    user('2026-12-07T13:30:00Z', HUMAN, [{ type: 'text', text: '<system-reminder>a reminder</system-reminder>' }]),
    user('2026-12-07T13:40:00Z', HUMAN, '<bash-input>git status</bash-input>'),
  ];
  assert.equal(stop(transcript, { page: PAGE('13:05') }).status, 0);
  assert.equal(stop([...transcript, user('2026-12-07T13:50:00Z', HUMAN, '<system-reminder>x</system-reminder> and ship it')], { page: PAGE('13:05') }).status, 2);
});

test('a project that keeps no request log passes', () => {
  assert.equal(stop([user('2026-12-07T13:05:00Z', HUMAN)], { settings: { records: ['changelog'] } }).status, 0);
});

// A page of entries, each a time and its lines.
const ENTRIES = (...entries) => ({ name: '2026-12-07.md', text: `# 2026-12-07 - DEV day 4\n\n${entries.map(([time, ...lines]) => `## ${time}\n\n- a message\n${lines.join('\n')}\n`).join('\n')}` });
const MESSAGE = [user('2026-12-07T13:05:00Z', HUMAN)];

test('an entry with no lesson line refuses, and the reason names the time and the three answers', () => {
  const result = stop(MESSAGE, { page: ENTRIES(['13:05']) });
  assert.equal(result.status, 2);
  assert.match(result.output, /13:05.*Lesson: \[.*Lesson: none: .*Lesson: -.*work-ends-with-a-look-back-the-signal\.md/s);
});

test('a link, an address, a reason and a dash each answer', () => {
  for (const lesson of ['[Labels](../../design/labels.md)', 'https://example.com/issues/12', 'none: rare, and found within the minute', '-']) {
    assert.equal(stop(MESSAGE, { page: ENTRIES(['13:05', `Lesson: ${lesson}`]) }).status, 0, lesson);
    project.remove();
    assert.equal(stop(MESSAGE, { page: ENTRIES(['13:05', `- Lesson: ${lesson}`]) }).status, 0, `in the list: ${lesson}`);
    project.remove();
  }
});

test('an answer that says nothing refuses', () => {
  for (const lesson of ['', 'none', 'none yet', 'none:', 'none: -', 'noted', 'will do better']) {
    assert.equal(stop(MESSAGE, { page: ENTRIES(['13:05', `Lesson: ${lesson}`]) }).status, 2, lesson);
    project.remove();
  }
});

test('one good answer never hides an empty one beside it', () => {
  assert.equal(stop(MESSAGE, { page: ENTRIES(['13:05', 'Lesson: [Labels](labels.md)', 'Lesson: none']) }).status, 2);
});

test('each message of the session is asked, and the entries before the first lesson line are left alone', () => {
  const three = ['12:00', '12:30', '13:05'].map((time) => user(`2026-12-07T${time}:00Z`, HUMAN));
  const skipped = stop(three, { page: ENTRIES(['12:00', 'Lesson: -'], ['12:30'], ['13:05', 'Lesson: -']) });
  assert.equal(skipped.status, 2);
  assert.match(skipped.output, /12:30/);
  assert.doesNotMatch(skipped.output, /13:05/);
  project.remove();
  assert.equal(stop(three, { page: ENTRIES(['12:00'], ['12:30'], ['13:05', 'Lesson: -']) }).status, 0);
});

test('an entry of another session is not asked', () => {
  const page = ENTRIES(['12:00', 'Lesson: -'], ['12:30'], ['13:05', 'Lesson: -']);
  assert.equal(stop([user('2026-12-07T12:00:00Z', HUMAN), ...MESSAGE], { page }).status, 0);
});

test('two messages logged together under a later heading are asked there', () => {
  const both = [user('2026-12-07T13:04:00Z', HUMAN), ...MESSAGE];
  assert.equal(stop(both, { page: ENTRIES(['13:06', 'Lesson: -']) }).status, 0);
  project.remove();
  assert.equal(stop(both, { page: ENTRIES(['13:06']) }).status, 2);
});

test('a page with Windows line ends is read the same', () => {
  const page = ENTRIES(['13:05', 'Lesson: -']);
  assert.equal(stop(MESSAGE, { page: { ...page, text: page.text.replaceAll('\n', '\r\n') } }).status, 0);
});
