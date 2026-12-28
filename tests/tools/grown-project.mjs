// A project that has grown: hundreds of branches, tickets and pages, a long log and a long session, built in one call to git.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Project } from './project.mjs';

const BRANCHES = 400;
const TICKETS = 1500;
const WAITING = 80;
const DAYS = 200;
const MESSAGES = 30;
const FILES = 2000;
const STAGED = 100;
const ENTRIES = 12_000;
const START = Date.UTC(2026, 11, 7, 8) / 1000;

const KIND = 'door';
const TICKET_FOLDER = 'docs/development/tickets';
export const LAST_WAITING = `FEAT-${TICKETS}`;
const range = (count) => Array.from({ length: count }, (_, index) => index + 1);
const TEXT = 'The door opens once the player holds the key, and stays open for the rest of the visit. '.repeat(12);

const day = (number) => new Date(Date.UTC(2026, 4, 21 + number)).toISOString().slice(0, 10);
const minute = (entry, between = ':') => `${String(8 + Math.floor(entry / 6)).padStart(2, '0')}${between}${String((entry % 6) * 10).padStart(2, '0')}`;

const ticketPath = (number) => `${TICKET_FOLDER}/feat-${number}.md`;
const ticket = (number, isDone) => [
  '---', `id: FEAT-${number}`, `story: STORY-${Math.ceil(number / 4)}`, 'tags: component', `kind: ${KIND}`, 'size: small', `go: ${day((number % DAYS) + 1)}#${minute((number % MESSAGES) + 1, '')}`, '---', '',
  `# Open The Door ${number}`, '', '## Depends On', '', '`-`', '', '## Build', '', TEXT, '', `See [Another](feat-${(number % TICKETS) + 1}.md#build).`,
  ...(isDone ? ['', '## Done', '', '### Proof', '', '- [It works](feat-1.md)'] : []), ''].join('\n');
const story = (number) => ['---', `id: STORY-${number}`, '---', '', `# Story ${number}`, '', '## Depends On', '', number > 1 ? `- STORY-${Math.ceil(number / 2)}` : '`-`', ''].join('\n');
const logPage = (number) => `# ${day(number)}\n\n${range(MESSAGES).map((entry) => `## ${minute(entry)}\n\n- Make the door open\n\nLesson: -\n`).join('\n')}`;
const lesson = (number) => `## Lesson ${number}\n\n${TEXT}\n`;

// The commits as a stream git reads in one call. Each branch leaves the trunk at a commit of its own.
class Stream {
  text = '';
  marks = 0;

  commit(ref, from, files) {
    this.marks += 1;
    this.text += `commit refs/heads/${ref}\nmark :${this.marks}\ncommitter Test <test@example.com> ${START + this.marks * 10} +0000\ndata 4\nwork\n${from ? `from :${from}\n` : ''}`;
    for (const [path, content] of Object.entries(files)) {
      this.text += `M 100644 inline ${path}\ndata ${Buffer.byteLength(content)}\n${content}\n`;
    }
    return this.marks;
  }
}

function history() {
  const stream = new Stream();
  const finished = TICKETS - WAITING;
  let trunk = stream.commit('main', 0, {
    'coentrify.json': JSON.stringify({ workflow: 'tickets', folders: { docs: 'docs', standards: 'standards' }, records: ['log', 'changelog'], releasesSeen: '0.0.1' }),
    'package.json': '{}',
    'docs/design/doors.md': `---\nkind: ${KIND}\nexample: doors.md\n---\n\n# Doors\n`,
    'standards/behavior/work-names-its-standards.md': '# Work Names Its Standards\n\n| Tag | Kind | The set |\n| --- | --- | --- |\n| `component` | A UI component | [Accessible](../ui/accessible.md) |\n',
    'standards/ui/accessible.md': '# Accessible\n',
    'docs/records/lessons.md': `# Lessons\n\n${range(TICKETS).map(lesson).join('\n')}`,
    ...Object.fromEntries(range(TICKETS).map((number) => [ticketPath(number), ticket(number, false)])),
    ...Object.fromEntries(range(Math.ceil(TICKETS / 4)).map((number) => [`docs/development/stories/story-${number}.md`, story(number)])),
    ...Object.fromEntries(range(DAYS).map((number) => [`docs/records/log/${day(number)}.md`, logPage(number)])),
    ...Object.fromEntries(range(FILES).map((number) => [`src/room-${number % 50}/door-${number}.js`, `export const door = ${number};\n`])),
  });
  for (const number of range(BRANCHES)) {
    trunk = stream.commit('main', trunk, { [ticketPath(number)]: ticket(number, true) });
    stream.commit(`branch-${number}`, trunk, number % 40 === 0 ? { [ticketPath(finished + number / 40)]: ticket(finished + number / 40, true) } : { [`src/branch-${number}.js`]: `${number}` });
  }
  stream.commit('main', trunk, Object.fromEntries(range(finished).filter((number) => number > BRANCHES).map((number) => [ticketPath(number), ticket(number, true)])));
  return stream.text;
}

// A session as long as a day's: the director's messages, the replies, and the calls with their results.
function transcript() {
  return range(ENTRIES).map((number) => {
    const timestamp = new Date((START + number) * 1000).toISOString();
    const user = { type: 'user', timestamp, message: { role: 'user', content: TEXT } };
    return JSON.stringify([
      number % 80 === 1 ? { ...user, origin: { kind: 'human' } } : { ...user, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: `call-${number - 3}`, is_error: number % 40 === 0, content: TEXT }] } },
      { type: 'assistant', timestamp, message: { role: 'assistant', id: `m-${number}`, content: [{ type: 'text', text: TEXT }] } },
      { type: 'assistant', timestamp, message: { role: 'assistant', id: `m-${number}`, content: [{ type: 'tool_use', id: `call-${number}`, name: 'Bash', input: { command: 'npm test' } }] } },
    ][number % 3 === 1 ? 0 : number % 3 === 2 ? 1 : 2]);
  }).join('\n');
}

export function grownProject() {
  const project = new Project();
  const { status, stderr } = spawnSync('git', ['fast-import', '--quiet', '--force'], { cwd: project.root, input: history(), encoding: 'utf8' });
  assert.equal(status, 0, stderr);
  project.git('reset', '-q', '--hard');
  // The reflog of the session: each commit of the trunk was made in this folder.
  const commits = project.git('log', '--reverse', '--first-parent', '--format=%H %ct', 'main').trim().split('\n').map((line) => line.split(' '));
  writeFileSync(join(project.root, '.git/logs/HEAD'), commits.map(([id, time], index) => `${commits[index - 1]?.[0] ?? '0'.repeat(40)} ${id} Test <test@example.com> ${time} +0000\tcommit: work\n`).join(''));
  project.write('.git/transcript.jsonl', `${transcript()}\n`);
  for (const number of range(STAGED)) {
    appendFileSync(join(project.root, ticketPath(number)), '\nThe door closes again at night.\n');
  }
  project.write(ticketPath(TICKETS + 1), ticket(TICKETS + 1, false));
  project.git('add', '-A');
  return project;
}
