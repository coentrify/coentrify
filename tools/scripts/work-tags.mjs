#!/usr/bin/env node
// Work Tags: turns a ticket's tags into the standards its work must follow (Work Names Its Standards).
//
// usage: work-tags.mjs [tag...]   prints the standards of the tags, or every tag with its set
//        work-tags.mjs --staged   refuses a commit whose tickets carry an unknown tag
//        work-tags.mjs hook       a Claude Code PostToolUse hook, with the hook's JSON on standard input
//
// The sets stand in the table of the project's own copy of Work Names Its Standards, a tag in code per row and
// its standards as links, so a standard the project did not adopt, whose link is gone, is never named. Sets under
// tags in coentrify.json add to them. The file name of any standard is a tag of its own. As a hook, a read of an
// open ticket answers with the standards of its tags, and a ticket with its go and no tags is named. The files
// are found from the ticket up, so a worktree answers from its own. The hook reminds and never refuses.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, posix, relative, sep } from 'node:path';
import { TICKET_PREFIXES, isEntryPoint, stagedChanges, stagedText } from './docs-checks.mjs';
import { hookInput } from './as-hook.mjs';
import { Exit } from './exit.mjs';

const PROJECT_FILE = 'coentrify.json';
const PAGE = 'behavior/work-names-its-standards.md';
const MARKDOWN = '.md';
const NONE = 'none';
const ROW = /^\|\s*`([a-z0-9-]+)`\s*\|(.*)$/;
const LINK = /\]\(([^)#\s]+\.md)(?:#[^)\s]*)?\)/g;
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const ID = new RegExp(`^(?:${TICKET_PREFIXES.join('|')})-\\d+$`);
const ARCHIVE = 'development/archive/';
// A command that shows a file, and the words of one that can name a markdown file.
const SHOWS = /(?:^|[\s;&|(])(?:cat|head|tail|sed|less|more|bat|awk)\s/;
const WORD = /"([^"]+)"|'([^']+)'|([^\s;&|<>()"']+)/g;
const FOLDER = /(?:^|[;&|]\s*)cd\s+(?:"([^"]+)"|'([^']+)'|([^\s;&|]+))/g;

const unique = (list) => [...new Set(list)];
const slashes = (path) => path.split(sep).join('/');

// The tags and the sets of the project at a root: the page's table, then the project's own.
export function sets(root) {
  const file = join(root, PROJECT_FILE);
  const config = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const standards = config.folders?.standards ?? 'standards';
  const found = new Map();
  const page = join(root, standards, PAGE);
  for (const line of existsSync(page) ? readFileSync(page, 'utf8').split('\n') : []) {
    const [, tag, rest] = line.match(ROW) ?? [];
    if (tag !== undefined) {
      found.set(tag, [...rest.matchAll(LINK)].map(([, target]) => posix.normalize(posix.join(standards, dirname(PAGE), target))));
    }
  }
  for (const [tag, paths] of Object.entries(config.tags ?? {})) {
    found.set(tag, unique([...(found.get(tag) ?? []), ...paths]));
  }
  return { found, standards, docs: config.folders?.docs ?? 'docs' };
}

// The standards of the tags, each once, and the tags nothing knows.
export function resolve(root, tags, { found, standards }) {
  const folder = join(root, standards);
  const files = tags.some((tag) => !found.has(tag)) && existsSync(folder) ? readdirSync(folder, { recursive: true }).map(slashes) : [];
  const paths = [];
  const unknown = [];
  for (const tag of tags) {
    const own = files.filter((path) => basename(path) === `${tag}${MARKDOWN}` && tag !== 'overview');
    if (found.has(tag)) {
      paths.push(...found.get(tag));
    } else if (own.length > 0) {
      paths.push(...own.map((path) => `${standards}/${path}`));
    } else {
      unknown.push(tag);
    }
  }
  return { paths: unique(paths), unknown };
}

// A ticket's id, its tags and whether it has its go, or undefined for a page that is no ticket.
export function ticketOf(text) {
  const front = text.match(FRONT)?.[1] ?? '';
  const field = (name) => front.match(new RegExp(`^${name}:[ \\t]*([^\\n#]*)`, 'm'))?.[1].trim();
  const id = field('id');
  if (id === undefined || !ID.test(id)) {
    return undefined;
  }
  const tags = field('tags')?.replace(/^\[|\]$/g, '').split(',').map((tag) => tag.trim()).filter(Boolean);
  return { id, go: Boolean(front.match(/^go:[ \t]*\S/m)), tags };
}

const known = ({ found }) => [...found.keys()].join(', ');

function rootOf(path) {
  for (let folder = dirname(path); ; folder = dirname(folder)) {
    if (existsSync(join(folder, PROJECT_FILE))) {
      return folder;
    }
    if (folder === dirname(folder)) {
      return undefined;
    }
  }
}

// The markdown files a call shows: the file of a Read, or each one a command that shows files names.
function shown({ tool_input: input = {}, cwd = process.cwd() }) {
  if (typeof input.file_path === 'string') {
    return [input.file_path].filter((path) => path.endsWith(MARKDOWN));
  }
  if (typeof input.command !== 'string' || !input.command.includes(MARKDOWN) || !SHOWS.test(input.command)) {
    return [];
  }
  const pick = ([, ...groups]) => groups.find((group) => group !== undefined);
  const from = [cwd, ...[...input.command.matchAll(FOLDER)].map(pick).map((folder) => (isAbsolute(folder) ? folder : join(cwd, folder)))];
  return [...input.command.matchAll(WORD)].map(pick).filter((word) => word.endsWith(MARKDOWN))
    .map((word) => (isAbsolute(word) ? word : from.map((folder) => join(folder, word)).find(existsSync)))
    .filter(Boolean);
}

// What the hook says about one file, or undefined for one that asks nothing.
function line(path) {
  const root = rootOf(path);
  if (root === undefined || !existsSync(path)) {
    return undefined;
  }
  const ticket = ticketOf(readFileSync(path, 'utf8'));
  const table = ticket && sets(root);
  if (!ticket || table.found.size === 0 || slashes(relative(root, path)).startsWith(`${table.docs}/${ARCHIVE}`)) {
    return undefined;
  }
  if (ticket.tags === undefined) {
    return ticket.go ? `${ticket.id} names no tags. Add a tags field for its kind of work, or tags: ${NONE}: ${known(table)} (Work Names Its Standards).` : undefined;
  }
  const { paths, unknown } = resolve(root, ticket.tags.filter((tag) => tag !== NONE), table);
  const lines = [];
  if (paths.length > 0) {
    lines.push(`Whoever designs, builds or tests ${ticket.id} reads these in full first, and opens any other standard the work touches: ${paths.join(', ')} (Work Names Its Standards).`);
  }
  if (unknown.length > 0) {
    lines.push(`${ticket.id} carries an unknown tag: ${unknown.join(', ')}. The known ones: ${known(table)}, or a standard's own file name.`);
  }
  return lines.length > 0 ? lines.join(' ') : undefined;
}

function hook() {
  let payload;
  try {
    payload = JSON.parse(hookInput());
  } catch {
    return;
  }
  const lines = unique(shown(payload)).map(line).filter(Boolean);
  if (lines.length > 0) {
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: lines.join('\n') } }));
  }
}

function staged() {
  const table = sets('.');
  if (table.found.size === 0) {
    return;
  }
  const refused = stagedChanges()
    .map(({ path }) => path)
    .filter((path) => path.startsWith(`${table.docs}/`) && path.endsWith(MARKDOWN) && !path.startsWith(`${table.docs}/${ARCHIVE}`))
    .flatMap((path) => {
      const tags = ticketOf(stagedText(path))?.tags ?? [];
      return resolve('.', tags.filter((tag) => tag !== NONE), table).unknown.map((tag) => `work-tags: ${path} carries the tag ${tag}, which names no set and no standard.`);
    });
  if (refused.length > 0) {
    console.error(`${refused.join('\n')}\nUse one of ${known(table)}, a standard's own file name, or add the set under tags in ${PROJECT_FILE} (Work Names Its Standards)`);
    throw new Exit(1);
  }
}

function print(tags) {
  const table = sets('.');
  if (tags.length === 0) {
    for (const [tag, paths] of table.found) {
      console.log(`${tag}: ${paths.join(', ') || '-'}`);
    }
    return;
  }
  const { paths, unknown } = resolve('.', tags, table);
  if (unknown.length > 0) {
    console.error(`work-tags: ${unknown.join(', ')} names no set and no standard. The sets: ${known(table)} (Work Names Its Standards)`);
    throw new Exit(1);
  }
  console.log(paths.join('\n'));
}

if (isEntryPoint(import.meta.url)) {
  const [first, ...rest] = process.argv.slice(2);
  if (first === 'hook') {
    hook();
  } else if (first === '--staged') {
    staged();
  } else {
    print(first === undefined ? [] : [first, ...rest]);
  }
}
