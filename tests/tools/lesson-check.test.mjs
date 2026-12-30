// The cases of the Lesson Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const START = '2026-12-07T13:00:00Z';
const LATER = '2026-12-07T14:00:00Z';
const PAGE = 'docs/records/lessons.md';
const CODE = { 'src/door.js': 'open' };
const DOCS = { 'docs/design/door.md': 'oak' };
const QUESTION = /what went wrong on the way that no step caught\?/;
let project;
let calls = 0;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const user = (timestamp, content, origin = { kind: 'human' }) => ({ type: 'user', timestamp, origin, message: { role: 'user', content } });
const assistant = (timestamp, text = 'The door opens.') => ({ type: 'assistant', timestamp, message: { role: 'assistant', content: [{ type: 'text', text }] } });
const failure = (timestamp) => ({ type: 'user', timestamp, message: { role: 'user', content: [{ type: 'tool_result', is_error: true, content: 'no' }] } });
const failures = (timestamp, number) => Array.from({ length: number }, () => failure(timestamp));

// A call and its result, as the transcript holds them.
function call(timestamp, { command, output = '', failed = false, name = 'Bash' }) {
  calls += 1;
  return [
    { type: 'assistant', timestamp, message: { role: 'assistant', content: [{ type: 'tool_use', id: `call-${calls}`, name, input: { command } }] } },
    { type: 'user', timestamp, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: `call-${calls}`, is_error: failed, content: output }] } },
  ];
}
const lesson = (timestamp, changes = {}) => call(timestamp, { command: `node lesson.mjs write ${PAGE}`, output: `lesson: written in ${PAGE}.`, ...changes });

// A project with one commit from before the session.
function begin(settings = {}) {
  project?.remove();
  project = new Project(settings);
  project.commitAt('2026-12-07 12:00', { 'readme.md': 'before' });
  return project;
}

// The hook at the end of a turn, on the transcript so far.
function stop(transcript = [user(START, 'Make a door'), assistant(LATER)], { active = false, folder = '.' } = {}) {
  project.write('.git/transcript.jsonl', `${transcript.map((entry) => JSON.stringify(entry)).join('\n')}\n`);
  const input = { stop_hook_active: active, cwd: join(project.root, folder), transcript_path: join(project.root, '.git', 'transcript.jsonl') };
  return project.hook('lesson-check.mjs', JSON.stringify(input));
}

function passes(result) {
  assert.equal(result.status, 0, result.output);
  assert.equal(result.output, '');
}

function asks(result, ...tells) {
  assert.equal(result.status, 2, result.output);
  assert.match(result.output, QUESTION);
  tells.forEach((tell) => assert.match(result.output, tell));
}

test('work that landed gets the one question, with what code counted, and "nothing" is written nowhere', () => {
  begin().commitAt('2026-12-07 13:30', CODE);
  const result = stop([user(START, 'Make a door'), ...failures(START, 2), user(START, 'No, the other way'), assistant(LATER)]);
  asks(result, /1 commit reached main/, /2 messages of the director's and 2 tool calls that failed/);
  assert.match(result.output, /Nothing\? End the turn, and write nothing down\./);
  assert.match(result.output, /lesson\.mjs write docs\/records\/lessons\.md --kind .*--question .*work-ends-with-a-look-back\.md/s);
});

test('a landing is asked about once, and the next one again, its counts from there on', () => {
  const said = [user(START, 'Make a door'), failure(START), assistant(LATER)];
  begin().commitAt('2026-12-07 13:30', CODE);
  asks(stop(said));
  passes(stop(said));
  said.push(user('2026-12-07T15:00:00Z', 'Which wood?'), assistant('2026-12-07T15:01:00Z', 'Oak.'));
  passes(stop(said));
  project.commitAt('2026-12-07 15:30', { 'src/window.js': 'open' });
  said.push(user('2026-12-07T15:20:00Z', 'Now a window'), assistant('2026-12-07T15:40:00Z'));
  asks(stop(said), /1 commit reached main/, /2 messages of the director's and 0 tool calls that failed/);
});

test('work on a branch passes, however much of it there is, and is asked about once it reaches the trunk', () => {
  begin().git('switch', '-q', '-c', 'feat-1');
  project.commitAt('2026-12-07 13:30', CODE).commitAt('2026-12-07 13:40', DOCS);
  const said = [user(START, 'Make a door'), ...failures(START, 5), assistant(LATER)];
  passes(stop(said));
  project.git('switch', '-q', 'main');
  project.during('2026-12-08 09:00', () => project.git('merge', '-q', '--ff-only', 'feat-1'));
  const next = [user('2026-12-08T08:59:00Z', 'Land it'), assistant('2026-12-08T09:01:00Z')];
  asks(stop(next), /2 commits reached main/);
  passes(stop(next));
});

test('a branch pushed onto the trunk is a landing, and so is a pull request the agent merged', () => {
  begin().git('switch', '-q', '-c', 'feat-1');
  project.commitAt('2026-12-07 13:30', CODE);
  passes(stop());
  project.git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  asks(stop());
  for (const merge of [{ command: 'gh pr checks 4 && gh pr merge 4 --squash' }, { command: 'gh api -X PUT repos/a/b/pulls/4/merge' }, { command: 'GH_TOKEN=x gh api --method=PUT /repos/a/b/pulls/4/merge' }, { name: 'mcp__github__merge_pull_request' }]) {
    begin();
    asks(stop([user(START, 'Merge it'), ...call(START, merge), assistant(LATER)]), /a pull request was merged/);
    begin();
    passes(stop([user(START, 'Merge it'), ...call(START, { ...merge, failed: true }), assistant(LATER)]));
  }
  for (const command of ['grep -rn "gh pr merge" docs', 'gh api repos/a/b/pulls/4/merge', "cat > land.sh <<'EOF'\ngh pr checks 4 &&\ngh pr merge 4\nEOF", 'echo "then:\ngh pr merge 4"']) {
    begin();
    passes(stop([user(START, 'Who merges?'), ...call(START, { command }), assistant(LATER)]));
  }
});

test('what others landed is no work of the session, pulled or merged forward', () => {
  begin().git('switch', '-q', '-c', 'other');
  project.commitAt('2026-12-07 13:30', CODE).git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  project.git('switch', '-q', 'main');
  project.git('reflog', 'expire', '--expire=now', '--all');
  project.during('2026-12-07 13:40', () => project.git('merge', '-q', 'origin/main'));
  passes(stop());
});

test('the trunk is the branch coentrify.json names, and the branch checked out where that one is missing', () => {
  begin({ trunk: 'dev' }).git('switch', '-q', '-c', 'dev');
  project.git('switch', '-q', 'main');
  project.commitAt('2026-12-07 13:30', CODE);
  passes(stop());
  project.git('switch', '-q', 'dev');
  project.commitAt('2026-12-07 13:40', CODE);
  asks(stop(), /1 commit reached dev/);
  begin({ trunk: 'gone' }).commitAt('2026-12-07 13:30', CODE);
  asks(stop());
});

test('a worktree keeps its own record', () => {
  begin().commitAt('2026-12-07 13:30', CODE);
  asks(stop());
  project.git('worktree', 'add', '-q', 'tree', '-b', 'feat-1');
  passes(stop(undefined, { folder: 'tree' }));
  passes(stop());
});

test('a lesson written or judged by the script answers for the work before it, whatever the reply holds', () => {
  for (const changes of [{}, { command: 'npm run lesson -- write', output: `\n> game@1.0.0 lesson\n\nlesson: written in ${PAGE}.` }, { output: [{ type: 'text', text: `lesson: judged in ${PAGE}.` }] }]) {
    begin().commitAt('2026-12-07 13:30', CODE);
    const said = [user(START, 'Make a door'), ...lesson(LATER, changes), assistant(LATER)];
    passes(stop(said));
    passes(stop(said));
  }
});

test('work after the last lesson is asked about, and counts from there', () => {
  begin().commitAt('2026-12-07 13:30', CODE).commitAt('2026-12-07 14:30', { 'src/window.js': 'open' });
  const result = stop([user(START, 'Make a door'), failure(START), ...lesson(LATER), user('2026-12-07T14:10:00Z', 'Now a window'), assistant('2026-12-07T15:00:00Z')]);
  asks(result, /1 commit reached main/, /1 message of the director's and 0 tool calls that failed/);
});

test('a lesson on a remark leaves the work still on its branch to be asked about at its landing', () => {
  begin().git('switch', '-q', '-c', 'feat-1');
  project.commitAt('2026-12-07 13:30', CODE);
  const said = [user(START, 'Too small'), ...lesson(LATER), assistant(LATER)];
  passes(stop(said));
  project.git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  asks(stop([...said, user('2026-12-07T15:00:00Z', 'Land it'), assistant('2026-12-07T15:01:00Z')]));
});

test('a refused call, a look at the script and a line in the reply are no lesson', () => {
  for (const changes of [{ output: 'lesson: --score is empty.', failed: true }, { command: 'cat lesson.mjs', output: 'console.log(`lesson: written`)' }, { command: 'ls' }]) {
    begin().commitAt('2026-12-07 13:30', CODE);
    asks(stop([user(START, 'Make a door'), ...lesson(LATER, changes), assistant(LATER, 'Learned: 80. Now in docs/design/door.md')]));
  }
});

test('records and development docs alone are never asked about', () => {
  begin().commitAt('2026-12-07 13:30', { 'docs/records/log/2026-12-07.md': 'a', 'docs/development/tickets/FEAT-1.md': 'b' });
  passes(stop([user(START, 'File it'), ...failures(START, 9), assistant(LATER)]));
});

test('pages of the docs are asked about only past the usual failed calls, and one other file at once', () => {
  begin();
  const said = [];
  [1, 3, 2].forEach((number, index) => {
    project.commitAt(`2026-12-07 1${3 + index}:30`, { 'src/door.js': `open ${index}` });
    said.push(user(`2026-12-07T1${3 + index}:00:00Z`, 'Make a door'), ...failures(`2026-12-07T1${3 + index}:10:00Z`, number), assistant(`2026-12-07T1${3 + index}:40:00Z`));
    asks(stop(said));
  });
  for (let minute = 10; minute < 22; minute += 1) {
    project.commitAt(`2026-12-07 16:${minute}`, { 'docs/design/door.md': `oak ${minute}` });
  }
  said.push(...failures('2026-12-07T16:30:00Z', 2), assistant('2026-12-07T16:40:00Z'));
  passes(stop(said));
  said.push(failure('2026-12-07T16:50:00Z'), assistant('2026-12-07T16:55:00Z'));
  asks(stop(said), /3 tool calls that failed, where 2 is usual here/);
  begin().commitAt('2026-12-07 13:30', { ...DOCS, ...CODE });
  asks(stop());
  begin().commitAt('2026-12-07 13:30', { 'docs/design/door.js': 'open' });
  asks(stop());
  begin().commitAt('2026-12-07 13:30', { 'docs/design/caf\u00e9.md': 'oak' });
  passes(stop());
});

test('a branch that ends in a page is judged by all it brings', () => {
  begin().git('switch', '-q', '-c', 'feat-1');
  project.commitAt('2026-12-07 13:30', CODE).commitAt('2026-12-07 13:40', DOCS);
  project.git('switch', '-q', 'main');
  project.git('worktree', 'add', '-q', 'tree', 'main', '--detach');
  project.git('-C', 'tree', 'switch', '-q', '--ignore-other-worktrees', 'main');
  project.during('2026-12-07 13:50', () => project.git('-C', 'tree', 'merge', '-q', '--ff-only', 'feat-1'));
  asks(stop(undefined, { folder: 'tree' }));
});

const lessonPage = (at, verdict, ...rest) => ({ [PAGE]: `# Lessons\n\n## Doors\n\n- Written: ${at}, by builder-1\n- Score: 60\n- Beyond: A thing people use is drawn beside a person first\n- Judged: ${verdict}\n${rest.join('\n')}\n` });
const OLD = '2026-12-01 09:00';
const now = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

test('a lesson open for more than a day refuses with its kind, and a judged or a new one passes', () => {
  const run = (files) => {
    begin().git('switch', '-q', '-c', 'feat-1');
    project.commitAt('2026-12-07 13:30', files);
    return stop();
  };
  const late = run({ ...CODE, ...lessonPage(OLD, 'open') });
  assert.equal(late.status, 2);
  assert.match(late.output, /1 lesson waits more than a day to be judged: Doors/);
  assert.doesNotMatch(late.output, QUESTION);
  passes(run({ ...CODE, ...lessonPage(OLD, 'kept: docs/design/door.md, by conductor') }));
  passes(run({ ...CODE, ...lessonPage(now(), 'open') }));
  passes(run(lessonPage(OLD, 'open')));
});

test('in a contributor project a lesson still to be filed is named at the next landing, and from the next day on every turn', () => {
  const run = ({ at = OLD, filed = '- Filed: open', verdict = 'kept: docs/design/door.md, by conductor', filing = 'automatic', isContributor = true, branch = 'feat-1' } = {}) => {
    begin({ contributor: isContributor, filing }).git('switch', '-q', '-C', branch);
    project.commitAt('2026-12-07 13:30', { ...CODE, ...lessonPage(at, verdict, filed) });
    return stop();
  };
  for (const filed of ['- Filed: open', '- Filed: waits: a second case, seen on one door', '']) {
    const late = run({ filed });
    assert.equal(late.status, 2, filed);
    assert.match(late.output, /1 lesson for other projects is still to be filed: Doors \(docs\/records\/lessons\.md\).*File each now as an issue.*lesson\.mjs file/s);
    assert.doesNotMatch(late.output, /director/);
    assert.doesNotMatch(late.output, QUESTION);
  }
  passes(run({ filed: '- Filed: https://github.com/a/b/issues/12' }));
  passes(run({ filed: '- Filed: no: the exporter is our own work' }));
  passes(run({ verdict: 'dropped: the door was never made, by conductor' }));
  passes(run({ isContributor: false }));
  passes(run({ at: now() }));
  asks(run({ at: now(), branch: 'main' }), /1 lesson for other projects is still to be filed: Doors/);
  assert.match(run({ filing: 'review' }).output, /show the director the drafts in one list/i);
});

test('one refusal holds everything that is asked at that moment', () => {
  begin({ contributor: true, filing: 'automatic' }).commitAt('2026-12-07 13:30', { ...CODE, ...lessonPage(OLD, 'open') });
  asks(stop(), /--beyond "/, /1 lesson waits more than a day to be judged: Doors/);
  begin().commitAt('2026-12-07 13:30', CODE);
  assert.doesNotMatch(stop().output, /--beyond/);
});

test('a turn with no commit, and one a stop hook already refused, pass', () => {
  begin();
  passes(stop());
  project.commitAt('2026-12-07 13:30', CODE);
  passes(stop(undefined, { active: true }));
  asks(stop());
});

test('a folder with no commit and a transcript that is missing pass', () => {
  project = new Project();
  const input = { stop_hook_active: false, cwd: project.root, transcript_path: join(project.root, 'none.jsonl') };
  passes(project.hook('lesson-check.mjs', JSON.stringify(input)));
  assert.equal(existsSync(join(project.root, 'none.jsonl')), false);
  passes(stop([user(START, 'Hello')]));
});

test('a record that is broken, or that names a commit that is gone, starts over', () => {
  for (const record of ['{"trunk": [', JSON.stringify({ trunk: ['0123456789abcdef0123456789abcdef01234567'], at: START, failed: [] })]) {
    begin().commitAt('2026-12-07 13:30', CODE).write('.git/coentrify-look-back', record);
    asks(stop());
    passes(stop());
  }
});
