// The shared reader of a session's transcript, and the six hooks on it: each still refuses on a transcript past the
// size Node can hold in one string, and one that breaks down is seen.
import assert from 'node:assert/strict';
import { appendFileSync, mkdtempSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, test } from 'node:test';
import { entriesFromEnd, firstEntry, lastReply } from '../../tools/scripts/transcript.mjs';
import { Project } from './project.mjs';

const MB = 1024 * 1024;
const PAST_ONE_STRING = 540 * MB;
const AT = '2026-12-07T13:00:00Z';
const folder = mkdtempSync(join(tmpdir(), 'transcript-'));
after(() => rmSync(folder, { recursive: true, force: true }));

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const lines = (entries) => entries.map((entry) => JSON.stringify(entry)).join('\n');
const file = (name, text) => {
  const path = join(folder, name);
  writeFileSync(path, text);
  return path;
};
const reply = (text) => ({ type: 'assistant', timestamp: AT, message: { id: 'said', content: [{ type: 'text', text }] } });
const asked = { type: 'user', timestamp: AT, origin: { kind: 'human' }, message: { content: 'Make a door' } };

// A transcript with a first entry, a hole that makes it longer than one string can be, and the entries at its end.
function huge(entries) {
  const path = join(project.root, '.git', 'huge.jsonl');
  writeFileSync(path, `${JSON.stringify(asked)}\n`);
  truncateSync(path, PAST_ONE_STRING);
  appendFileSync(path, `\n${lines(entries)}\n`);
  return path;
}

test('the entries come the latest first, whatever piece of the file a line falls into', () => {
  const sizes = [1, 10, MB - 20, MB, MB + 1, 3 * MB, 5, 0, 2 * MB - 40, 7];
  const entries = sizes.map((size, index) => ({ index, text: 'é'.repeat(size / 2) }));
  const path = file('pieces.jsonl', `${lines(entries)}\n`);
  assert.deepEqual([...entriesFromEnd(path)].map((entry) => entry.index), entries.map((entry) => entry.index).toReversed());
  assert.deepEqual([...entriesFromEnd(path)].at(-1), entries[0]);
  assert.equal(firstEntry(path, (entry) => entry.index === 5).text.length, entries[5].text.length);
});

test('a line cut off, a blank line and a last line with no end are read past, and a missing file holds nothing', () => {
  const path = file('cut.jsonl', `{"cut\n\n${lines([{ index: 1 }, { index: 2 }])}`);
  assert.deepEqual([...entriesFromEnd(path)].map((entry) => entry.index), [2, 1]);
  assert.deepEqual([...entriesFromEnd(join(folder, 'none.jsonl'))], []);
  assert.deepEqual([...entriesFromEnd(undefined)], []);
  assert.equal(firstEntry(file('empty.jsonl', ''), () => true), undefined);
});

test('only the entries that hold a word are given when words are named', () => {
  const path = file('words.jsonl', lines([{ type: 'user', index: 1 }, { type: 'assistant', index: 2 }, { type: 'user', index: 3 }]));
  assert.deepEqual([...entriesFromEnd(path, '"user"')].map((entry) => entry.index), [3, 1]);
});

test('the last reply is the last entry of the assistant with words in it', () => {
  const call = { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'one', name: 'Bash', input: {} }] } };
  assert.equal(lastReply({ transcript_path: file('reply.jsonl', lines([reply('first'), reply('last'), call])) }), 'last');
  assert.equal(lastReply({ transcript_path: file('none.jsonl', lines([call])) }), '');
});

// A turn at the end of a transcript that each hook refuses.
const batch = (name, id, input) => ({ type: 'assistant', message: { id: 'one', content: [{ type: 'tool_use', id, name, input }] } });
const REFUSED = {
  'commit-gate.mjs': {
    files: {},
    entries: [batch('Edit', 'edit', {}), batch('Bash', 'commit', { command: 'git commit -m x' })],
    input: { tool_name: 'Bash', tool_use_id: 'commit', tool_input: { command: 'git commit -m x' } },
    says: /one batch/,
  },
  'chat-options-check.mjs': { files: {}, entries: [reply('FEAT-12 asks how the door opens:\n\na) it slides\nb) it swings\n')], says: /The Conductor/ },
  'wiki-link-check.mjs': {
    settings: { wikiDomain: 'doors.local' },
    files: { 'package.json': JSON.stringify({ scripts: { 'start:wiki': 'vitepress dev --port 5173' } }) },
    entries: [reply('See http://localhost:5173/design/door')],
    says: /localhost/,
  },
  'greet-check.mjs': {
    settings: { version: '0.2.0' },
    files: { 'CLAUDE.md': 'The greeting:\n\n```\ncoentrify\n\nmade together\n```\n', '.git/coentrify-greeted': '0.1.0\n' },
    entries: [reply('The door opens.')],
    says: /lacks the greeting/,
  },
  'logged-message-check.mjs': { settings: { records: ['log'] }, files: {}, entries: [asked, reply('The door opens.')], says: /has no entry in the request log/ },
  'lesson-check.mjs': { work: true, files: {}, entries: [asked, reply('The door opens.')], says: /what went wrong on the way that no step caught/ },
};

function run(script, transcript, { files, work, input = {} }) {
  for (const [path, text] of Object.entries(files)) {
    project.write(path, text);
  }
  if (work) {
    project.commitAt('2026-12-07 14:00', { 'src/door.js': 'open' });
  }
  return project.hook(script, JSON.stringify({ cwd: project.root, transcript_path: transcript, ...input }));
}

for (const [script, turn] of Object.entries(REFUSED)) {
  test(`${script} still refuses at the end of a transcript past 512 MB`, () => {
    project = new Project(turn.settings ?? {});
    const result = run(script, huge(turn.entries), turn);
    assert.equal(result.status, 2, result.output);
    assert.match(result.output, turn.says);
  });
}

// A folder in the transcript's place opens and cannot be read, so the reader throws.
test('a commit gate that breaks down refuses the commit and names the crash, and keeps what it had found', () => {
  project = new Project({});
  const commit = (command) => run('commit-gate.mjs', project.root, { files: {}, input: { tool_name: 'Bash', tool_use_id: 'commit', tool_input: { command } } });
  const broken = commit('git commit -m x');
  assert.equal(broken.status, 2, broken.output);
  assert.match(broken.output, /The Commit Gate broke down and checked nothing: EISDIR/);
  const found = commit('npm test; git commit -m x');
  assert.equal(found.status, 2, found.output);
  assert.doesNotMatch(found.output, /broke down/);
  assert.equal(commit('ls').status, 0);
});

for (const script of Object.keys(REFUSED).filter((name) => name !== 'commit-gate.mjs')) {
  test(`${script} that breaks down lets the turn end and tells the user`, () => {
    const turn = REFUSED[script];
    project = new Project(turn.settings ?? {});
    const result = run(script, project.root, turn);
    assert.equal(result.status, 0, result.output);
    assert.match(JSON.parse(result.output).systemMessage, /broke down and checked nothing: EISDIR/);
  });
}
