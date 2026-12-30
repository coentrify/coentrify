// What the checks on a project's docs share: the project's settings, the staged text and the lines a commit
// adds, the prose of a page outside code, and which pages are knowledge pages.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Exit } from './exit.mjs';

const PROJECT_FILE = 'coentrify.json';
const DEFAULT_DOCS = 'docs';
const DEFAULT_STANDARDS = 'standards';
const FENCE = '```';
const CODE_SPAN = /(`+)([\s\S]*?[^`])\1(?!`)/g;
const BLOCK_START = /^\s*(?:$|#{1,6}\s|[-*+]\s|\d+[.)]\s|>|\|)/;
const LINK_ADDRESS = /\]\([^)]*\)/g;
const HUNK_HEAD = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
const NO_KNOWLEDGE_FOLDERS = new Set(['development', 'records', 'workspace', 'ideas']);
// The id prefixes of the tickets, a game's design tickets among them (Work Tracking, Game Work Workflow: Design
// Ticket Types), and of the items that hold tickets.
export const TICKET_PREFIXES = ['FEAT', 'BUG', 'DEBT', 'HEAL', 'DOCS', 'SPIKE', 'GAME', 'LORE'];
export const PARENT_PREFIXES = ['EPIC', 'STORY'];

// Whether a project tracks its work in tickets, on the tickets workflow or on the flow.
export const isOnTickets = ({ workflow }) => workflow === 'tickets' || workflow === 'flow';
const UNREAD_FOLDERS = ['records', 'development/archive'];
const FRONT_PAGE = 'index.md';
const MARKDOWN = '.md';
const CHUNK = 2000;
const NEWLINE = 10;
const OBJECT_SIZE = /^[0-9a-f]+ [a-z]+ (\d+)$/;

// Whether a script runs as the program itself, read through real paths, so a script reached through a linked
// node_modules still runs its check.
export function isEntryPoint(url) {
  return process.argv[1] !== undefined && realpathSync(fileURLToPath(url)) === realpathSync(process.argv[1]);
}

// What git prints, a file's name as it is written, since git escapes an accent by default and no check then finds the file.
export function git(args) {
  return execFileSync('git', ['-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

// The project's settings from coentrify.json, each with its default.
export function project() {
  const file = existsSync(PROJECT_FILE) ? JSON.parse(readFileSync(PROJECT_FILE, 'utf8')) : {};
  return {
    docs: file.folders?.docs ?? DEFAULT_DOCS,
    standards: file.folders?.standards ?? DEFAULT_STANDARDS,
    visibility: file.visibility ?? 'public',
    imageCapKb: file.imageCapKb ?? 300,
    workflow: file.workflow,
    modules: file.modules ?? {},
    contributor: file.contributor === true,
    filing: file.filing ?? 'review',
    trunk: file.trunk ?? 'main',
  };
}

// The paths a commit adds, changes or renames with a change, by git's status letter.
export function stagedChanges() {
  return git(['diff', '--cached', '--name-status', '-M'])
    .split('\n')
    .filter(Boolean)
    .map((row) => row.split('\t'))
    .map(([status, ...paths]) => ({ status, path: paths.at(-1) }))
    .filter(({ status }) => status.startsWith('A') || status.startsWith('M') || (status.startsWith('R') && status !== 'R100'));
}

// Every path a commit touches, a deleted path and a renamed path's old one included, so a check can tell
// whether the commit stages a file it reads.
export function stagedPaths() {
  return git(['diff', '--cached', '--name-status', '-M'])
    .split('\n')
    .filter(Boolean)
    .flatMap((row) => row.split('\t').slice(1));
}

// Whether a commit touches a page under one of the folders or one of the files, for a check that reads
// nothing else and ends at once without one.
export function stagesAny({ folders = [], files = [], extension = MARKDOWN }) {
  return stagedPaths().some(
    (path) => files.includes(path) || (path.endsWith(extension) && folders.some((folder) => path.startsWith(`${folder}/`))),
  );
}

export function stagedText(path) {
  return git(['show', `:${path}`]);
}

// What git holds under each of the names, such as an object's id, ":<path>" or "HEAD:<path>", as pairs of the name and its
// bytes, read in a few calls, however many there are. A name git does not know is left out. A call to git per page is
// quick in a small project and stops everybody in a large one.
export function* readObjects(names, onRead = () => {}) {
  for (let at = 0; at < names.length; at += CHUNK) {
    const chunk = names.slice(at, at + CHUNK);
    onRead();
    const { stdout } = spawnSync('git', ['cat-file', '--batch'], { input: `${chunk.join('\n')}\n`, maxBuffer: Infinity });
    let start = 0;
    for (const name of chunk) {
      const end = stdout.indexOf(NEWLINE, start);
      const size = stdout.toString('utf8', start, end).match(OBJECT_SIZE)?.[1];
      start = end + 1;
      if (size !== undefined) {
        yield [name, stdout.subarray(start, start + Number(size))];
        start += Number(size) + 1;
      }
    }
  }
}

const wordsOf = (line) => line.replace(LINK_ADDRESS, '](');

// The pages under the paths that the working tree adds, changes or renames against the last commit, an
// untracked one included, by git's status letter, for a check a builder runs without touching the index.
export function worktreeChanges(paths) {
  const changed = git(['diff', 'HEAD', '--name-status', '-M', '--', ...paths])
    .split('\n')
    .filter(Boolean)
    .map((row) => row.split('\t'))
    .map(([status, ...names]) => ({ status, path: names.at(-1) }))
    .filter(({ status }) => status.startsWith('A') || status.startsWith('M') || (status.startsWith('R') && status !== 'R100'));
  const untracked = git(['ls-files', '--others', '--exclude-standard', '--', ...paths])
    .split('\n')
    .filter(Boolean)
    .map((path) => ({ status: 'A', path, untracked: true }));
  return [...changed, ...untracked];
}

// The numbers of the lines a commit adds to a page, in its staged text, whose words change, or with base HEAD,
// the lines the working tree adds against the last commit. A line whose only change is a link's address reads
// as a line its hunk removes, so it counts as unchanged.
export function addedLines(path, base = '--cached') {
  const numbers = new Set();
  let next = undefined;
  let removed = [];
  let added = [];
  const settle = () => {
    const kept = new Set(removed.map(wordsOf));
    for (const [number, line] of added) {
      if (!kept.has(wordsOf(line))) {
        numbers.add(number);
      }
    }
    removed = [];
    added = [];
  };
  for (const row of git(['diff', base, '--unified=0', '--', path]).split('\n')) {
    const hunk = row.match(HUNK_HEAD);
    if (hunk) {
      settle();
      next = Number(hunk[1]);
    } else if (next !== undefined && row.startsWith('-')) {
      removed.push(row.slice(1));
    } else if (next !== undefined && row.startsWith('+')) {
      added.push([next, row.slice(1)]);
      next += 1;
    }
  }
  settle();
  return numbers;
}

// The lines a diff without context takes out, each with its file, and the ones it puts in. A line's own dashes never
// read as a header, since a header stands before the first @@ of its file.
export function changedLines(diff) {
  const changes = { removed: [], added: [] };
  let path;
  let isInside = false;
  for (const line of diff.split('\n')) {
    if (line.startsWith('diff --git ')) {
      isInside = false;
    } else if (line.startsWith('@@ ')) {
      isInside = true;
    } else if (!isInside) {
      path = line.match(/^--- "?a\/(.*?)"?\t?$/)?.[1] ?? path;
    } else if (line.startsWith('-')) {
      changes.removed.push({ path, text: line.slice(1) });
    } else if (line.startsWith('+')) {
      changes.added.push(line.slice(1));
    }
  }
  return changes;
}

// Every line outside a code block, by its number, with its code spans blanked to spaces, so a line keeps its
// length. A code span runs over a line break inside a block, as markdown reads it, and a blank line, a heading,
// a list item, a quote or a table row ends a block, so a lone backtick before one opens no span.
export function proseLines(text) {
  const lines = text.split('\n');
  const prose = [];
  let block = [];
  let inCode = false;
  const settle = () => {
    const blanked = block.map((index) => lines[index]).join('\n').replace(CODE_SPAN, (span) => span.replace(/[^\n]/g, ' '));
    blanked.split('\n').forEach((line, offset) => {
      if (block.length > 0) {
        prose.push([block[offset] + 1, line]);
      }
    });
    block = [];
  };
  lines.forEach((line, index) => {
    if (line.trimStart().startsWith(FENCE)) {
      settle();
      inCode = !inCode;
      return;
    }
    if (inCode) {
      return;
    }
    if (BLOCK_START.test(line)) {
      settle();
    }
    block.push(index);
  });
  settle();
  return prose;
}

// A prose line without its link addresses, for a word that only counts in the text a reader sees.
export function withoutAddresses(line) {
  return line.replace(LINK_ADDRESS, '](');
}

function relative(path, docs) {
  return path.startsWith(`${docs}/`) ? path.slice(docs.length + 1) : undefined;
}

export function isDocsPage(path, docs) {
  return path.endsWith(MARKDOWN) && relative(path, docs) !== undefined;
}

// The records and the archive, which nobody edits, so no check reads them.
export function isUnread(path, docs) {
  const inside = relative(path, docs);
  return inside !== undefined && UNREAD_FOLDERS.some((folder) => inside.startsWith(`${folder}/`));
}

// A knowledge page: every page of the docs but the development docs, the records, the workspace docs, the
// ideas, the wiki's front page and the standards, wherever coentrify.json keeps them.
export function isKnowledgePage(path, docs, standards = DEFAULT_STANDARDS) {
  const inside = relative(path, docs);
  if (inside === undefined || !path.endsWith(MARKDOWN) || inside === FRONT_PAGE || path.startsWith(`${standards}/`)) {
    return false;
  }
  return !posix.dirname(inside).split('/').some((folder) => NO_KNOWLEDGE_FOLDERS.has(folder));
}

// Prints the problems and ends with exit code 1, or ends quietly when there are none.
export function finish(name, problems) {
  if (problems.length === 0) {
    return;
  }
  console.error(`${name}: ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
  for (const problem of problems) {
    console.error(`- ${problem}`);
  }
  throw new Exit(1);
}
