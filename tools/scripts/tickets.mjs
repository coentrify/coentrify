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

// The tickets whose front matter holds a line, in a commit, or in the working tree where none is given.
export function ticketsWith(line, folder, ref) {
  const found = lines(git('grep', '-l', '-E', ...(ref ? [] : ['--untracked']), `^${line}[[:space:]]*$`, ...(ref ? [ref] : []), '--', folder));
  return found.map((name) => ticketOf(ref ? git('show', name) : existsSync(name) ? readFileSync(name, 'utf8') : '')).filter(Boolean);
}

// Whether a ticket holds a Proof, in the working tree or on any branch.
export function isFinished({ id, done }, folder) {
  const branches = lines(git('for-each-ref', '--format=%(refname)', 'refs/heads'));
  return done || branches.some((ref) => ticketsWith(`id: ${id}`, folder, ref).some((ticket) => ticket.done));
}

// Whether a ticket is small, or its size says why it cannot be cut.
export const isSmall = ({ size = '' }) => SMALL.test(size) || UNCUT.test(size);
