#!/usr/bin/env node
// The Ready Work Gate: refuses the start of a builder while finished work waits to land, as a Claude Code
// PreToolUse hook (Ready Work Goes First).
//
// usage: ready-work-gate.mjs        lists the branches that wait to land
//        ready-work-gate.mjs hook   the hook, with its JSON on standard input
//
// It reads workflow, trunk, promoted and folders.docs in coentrify.json, and stays silent unless the project is
// on the tickets workflow. A branch waits once a ticket on it has a Done part with a Proof that the trunk lacks,
// and no other ticket of its story with a go is left to build. A ticket's aside field, with a reason, sets its
// branch aside. A launch passes that starts no builder, or whose input names the work that waits.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { PARENT_PREFIXES, TICKET_PREFIXES, isEntryPoint } from './docs-checks.mjs';
import { ticketIds } from './agent-field-reminder.mjs';
import { Exit } from './exit.mjs';

const TICKETS = 'tickets';
const TRUNK = 'main';
const REFUSED = 2;
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const ID = new RegExp(`^(?:${[...TICKET_PREFIXES, ...PARENT_PREFIXES].join('|')})-\\d+$`);
const PARENT = new RegExp(`^(?:${PARENT_PREFIXES.join('|')})-`);
const ROLE = /\b(builder|tester|designer|scout|healer|docs-agent|reviewer|conductor)(?:-\d+)?\b/i;
const NUMBERED_ROLE = /\b(builder|tester|designer|scout|healer|docs-agent|reviewer|conductor)-\d+\b/i;
const EMPTY = /^[\s`-]*$/;

// The matcher a project wires the hook under: the Agent tool, and the start of a session of its own.
export const MATCHER = 'Agent|Task|mcp__.*(start_session|create_session)';

// What git prints, or nothing where it finds nothing or knows no such name.
function git(...args) {
  const result = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return result.status === 0 ? result.stdout : '';
}
const lines = (text) => text.split('\n').filter(Boolean);

function ticketOf(text) {
  const front = text.match(FRONT)?.[1] ?? '';
  const field = (name) => front.match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'm'))?.[1].trim() || undefined;
  const id = field('id');
  const done = text.split(/^## Done[ \t]*$/m)[1]?.split(/^## /m)[0] ?? '';
  const proof = done.split(/^### Proof[ \t]*$/m)[1]?.split(/^### /m)[0] ?? '';
  return id !== undefined && ID.test(id) && !PARENT.test(id)
    ? { id, story: field('story'), go: field('go') !== undefined, aside: field('aside') !== undefined, done: !EMPTY.test(proof) }
    : undefined;
}

// The tickets whose front matter holds a line, in a commit, or in the working tree where none is given.
function ticketsWith(line, folder, ref) {
  const found = lines(git('grep', '-l', '-E', `^${line}[[:space:]]*$`, ...(ref ? [ref] : []), '--', folder));
  return found.map((name) => ticketOf(ref ? git('show', name) : existsSync(name) ? readFileSync(name, 'utf8') : '')).filter(Boolean);
}

// The branches that wait to land, each with its finished tickets and their stories.
export function waiting(config) {
  const trunk = `refs/heads/${config.trunk ?? TRUNK}`;
  const folder = `${config.folders?.docs ?? 'docs'}/development`;
  if (git('rev-parse', '--verify', '--quiet', trunk) === '') {
    return [];
  }
  const passed = [trunk, ...(config.promoted ?? []).map((name) => `refs/heads/${name}`)];
  const settled = new Map();
  const isOpen = ({ id }) => {
    if (!settled.has(id)) {
      const known = ticketsWith(`id: ${id}`, folder, trunk);
      const isAside = [...known, ...ticketsWith(`id: ${id}`, folder)].some(({ aside }) => aside);
      settled.set(id, isAside || known.some(({ done }) => done));
    }
    return !settled.get(id);
  };
  return lines(git('for-each-ref', '--format=%(refname)', `--no-merged=${trunk}`, 'refs/heads'))
    .filter((ref) => !passed.includes(ref))
    .flatMap((ref) => {
      const tickets = lines(git('diff', '--name-only', '--diff-filter=d', `${trunk}...${ref}`, '--', folder))
        .filter((path) => path.endsWith('.md'))
        .map((path) => ticketOf(git('show', `${ref}:${path}`)))
        .filter((ticket) => ticket?.done && !ticket.aside && isOpen(ticket));
      const stories = [...new Set(tickets.map(({ story }) => story).filter(Boolean))];
      const isAtWork = stories.some((story) => ticketsWith(`story: ${story}`, folder, ref).some(({ go, done }) => go && !done));
      return tickets.length > 0 && !isAtWork ? [{ branch: ref.replace('refs/heads/', ''), tickets: tickets.map(({ id }) => id), stories }] : [];
    });
}

// Whether a launch starts a builder: the first role its name, its title or its description names, or the first
// role with a number in its brief's first line where those name none.
export function startsBuilder({ name, title, description, prompt }) {
  const roles = [name, title, description].map((text) => String(text ?? '').match(ROLE)?.[1]);
  const brief = String(prompt ?? '').trimStart().split('\n')[0].match(NUMBERED_ROLE)?.[1];
  return [...roles, brief].find(Boolean)?.toLowerCase() === 'builder';
}

const list = (found) => found.map(({ branch, tickets }) => `- ${branch}: ${tickets.join(', ')}`).join('\n');

function hook(config) {
  const input = JSON.parse(readFileSync(0, 'utf8') || '{}').tool_input ?? {};
  if (!startsBuilder(input)) {
    return;
  }
  const found = waiting(config);
  const named = ticketIds(input);
  if (found.length === 0 || found.some(({ tickets, stories }) => [...tickets, ...stories].some((id) => named.includes(id)))) {
    return;
  }
  console.error(
    `Finished work waits to land, so no builder starts:\n${list(found)}\n` +
      'Land it first, then start the builder. A branch that cannot land soon is set aside with ' +
      '`aside: <reason>` in the front matter of its ticket on the trunk (Ready Work Goes First).',
  );
  throw new Exit(REFUSED);
}

if (isEntryPoint(import.meta.url)) {
  const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
  if (process.argv[2] === 'hook') {
    if (config.workflow === TICKETS) {
      hook(config);
    }
  } else {
    const found = waiting(config);
    console.log(found.length > 0 ? `Waits to land:\n${list(found)}` : 'Nothing waits to land.');
  }
}
