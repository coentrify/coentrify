// What the scripts of the tickets workflow read off a ticket, in the working tree or in a commit.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { PARENT_PREFIXES, TICKET_PREFIXES } from './docs-checks.mjs';

const FRONT = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const ID = new RegExp(`^(?:${[...TICKET_PREFIXES, ...PARENT_PREFIXES].join('|')})-\\d+$`);
const ANY_ID = new RegExp(`\\b(?:${[...TICKET_PREFIXES, ...PARENT_PREFIXES].join('|')})-\\d+\\b`, 'g');
const HELD = /^## (?:Question|To Refine)[ \t]*$/m;
export const PARENT = new RegExp(`^(?:${PARENT_PREFIXES.join('|')})-`);
const EMPTY = /^[\s`-]*$/;
const SMALL = /^small\b/i;
const CHUNK = 2000;
const PATIENCE = 3000;
const NEWLINE = 10;
const FOLDER = '40000 ';
const UNCUT = /\buncut:.*[\p{L}\p{N}]/iu;

// What git prints, or nothing where it finds nothing or knows no such name.
export function git(...args) {
  const result = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return result.status === 0 ? result.stdout : '';
}
export const lines = (text) => text.split('\n').filter(Boolean);

// What the Depends On of a page names.
export const dependsOn = (text) => [...new Set(text.split(/^## Depends On[ \t]*$/m)[1]?.split(/^## /m)[0].match(ANY_ID) ?? [])];

export function ticketOf(text) {
  const front = text.match(FRONT)?.[1] ?? '';
  const field = (name) => front.match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'm'))?.[1].trim() || undefined;
  const id = field('id');
  const done = text.split(/^## Done[ \t]*$/m)[1]?.split(/^## /m)[0] ?? '';
  const proof = done.split(/^### Proof[ \t]*$/m)[1]?.split(/^### /m)[0] ?? '';
  return id !== undefined && ID.test(id) && !PARENT.test(id)
    ? { id, story: field('story'), size: field('size'), go: field('go') !== undefined, aside: field('aside') !== undefined, agent: field('agent')?.split(/\s/)[0], priority: field('priority'), rework: field('rework') !== undefined,
        since: field('go') ?? '', isHeld: HELD.test(text), dependsOn: dependsOn(text), done: !EMPTY.test(proof) }
    : undefined;
}

// The tickets of the working tree whose front matter holds a line.
export function ticketsWith(line, folder) {
  const found = lines(git('grep', '-l', '-E', '--untracked', `^${line}[[:space:]]*$`, '--', folder));
  return found.map((name) => ticketOf(existsSync(name) ? readFileSync(name, 'utf8') : '')).filter(Boolean);
}

// What git holds under each of the given object ids, read in a few calls, however many there are.
function* objects(ids, onRead) {
  for (let at = 0; at < ids.length; at += CHUNK) {
    onRead();
    const { stdout } = spawnSync('git', ['cat-file', '--batch'], { input: `${ids.slice(at, at + CHUNK).join('\n')}\n`, maxBuffer: Infinity });
    for (let start = 0; start < stdout.length; ) {
      const end = stdout.indexOf(NEWLINE, start);
      const [id, , size] = stdout.toString('latin1', start, end).split(' ');
      start = end + 1;
      if (size !== undefined) {
        yield [id, stdout.subarray(start, start + Number(size))];
        start += Number(size) + 1;
      }
    }
  }
}

// The folders and the pages a tree of git holds itself. Each entry is a mode, a space, a name, a zero byte and the id.
function entriesOf(tree, idLength) {
  const entries = { folders: [], pages: [] };
  for (let start = 0; start < tree.length; ) {
    const end = tree.indexOf(0, start);
    const entry = tree.toString('utf8', start, end);
    start = end + 1 + idLength;
    const id = tree.toString('hex', end + 1, start);
    if (entry.startsWith(FOLDER)) {
      entries.folders.push(id);
    } else if (entry.endsWith('.md')) {
      entries.pages.push(id);
    }
  }
  return entries;
}

// The tickets of each local branch. Branches share most of their pages, so each version of a page is read once.
const branches = new Map();
export function ticketsOfBranches(folder) {
  if (!branches.has(folder)) {
    branches.set(folder, readBranches(folder));
  }
  return branches.get(folder);
}
function readBranches(folder) {
  const refs = lines(git('for-each-ref', '--format=%(refname)', 'refs/heads'));
  const start = Date.now();
  let isSaid = false;
  const onRead = () => {
    if (!isSaid && Date.now() - start > PATIENCE) {
      isSaid = true;
      console.error(`Still reading the tickets of ${refs.length} ${refs.length === 1 ? 'branch' : 'branches'} ...`);
    }
  };
  const found = spawnSync('git', ['cat-file', '--batch-check'], { input: refs.map((ref) => `${ref}:${folder}\n`).join(''), encoding: 'utf8', maxBuffer: Infinity }).stdout;
  const roots = lines(found).map((line) => line.match(/^([0-9a-f]+) tree /)?.[1]);
  const trees = new Map();
  for (let next = [...new Set(roots.filter(Boolean))]; next.length > 0; ) {
    for (const [id, tree] of objects(next, onRead)) {
      trees.set(id, entriesOf(tree, id.length / 2));
    }
    next = [...new Set([...trees.values()].flatMap(({ folders }) => folders))].filter((id) => !trees.has(id));
  }
  const tickets = new Map();
  for (const [id, page] of objects([...new Set([...trees.values()].flatMap(({ pages }) => pages))], onRead)) {
    const ticket = ticketOf(page.toString('utf8'));
    if (ticket) {
      tickets.set(id, ticket);
    }
  }
  const inTree = (id) => {
    const { folders, pages } = trees.get(id) ?? { folders: [], pages: [] };
    return [...pages.map((page) => tickets.get(page)).filter(Boolean), ...folders.flatMap(inTree)];
  };
  return new Map(refs.map((ref, index) => [ref, roots[index] ? inTree(roots[index]) : []]));
}

// Whether a ticket holds a Proof, in the working tree or on any branch.
const finished = new Map();
export function isFinished({ id, done }, folder) {
  if (!done && !finished.has(folder)) {
    finished.set(folder, new Set([...ticketsOfBranches(folder).values()].flatMap((tickets) => tickets.filter((ticket) => ticket.done).map((ticket) => ticket.id))));
  }
  return done || finished.get(folder).has(id);
}

// Whether a ticket is small, or its size says why it cannot be cut.
export const isSmall = ({ size = '' }) => SMALL.test(size) || UNCUT.test(size);
