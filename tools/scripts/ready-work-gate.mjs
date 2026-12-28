#!/usr/bin/env node
// The Ready Work Gate: refuses the start of a builder while finished work waits to land, on no ticket with a go, on a
// ticket that is not small, or past the number of builders the project runs at once, as a Claude Code PreToolUse hook
// (Ready Work Goes First, Building A Ticket, A Builder Starts On A Small Ticket, Agent Roles).
//
// usage: ready-work-gate.mjs        lists the branches that wait to land
//        ready-work-gate.mjs hook   the hook, with its JSON on standard input
//
// It reads workflow, trunk, promoted and folders.docs in coentrify.json, and stays silent unless the project is
// on the tickets workflow. A branch waits once a ticket on it has a Done part with a Proof that the trunk lacks,
// and no other ticket of its story with a go is left to build. A ticket's aside field, with a reason, sets its
// branch aside. A launch passes that starts no builder, or whose input names the work that waits.
//
// It then reads the size of each ticket the launch names, and of each ticket of a story it names, that has its go
// and no Proof on any branch. A size other than small refuses, and so does none, unless the size says why the ticket
// cannot be cut: "size: large, uncut: <reason>".
//
// A builder is at work while the agent field of a ticket with a go and no Proof names it. A launch is refused once
// as many are at work as builders in coentrify.json says, 3 by default, not counting one whose ticket it takes over.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { PARENT_PREFIXES, TICKET_PREFIXES, isEntryPoint } from './docs-checks.mjs';
import { ticketIds } from './agent-field-reminder.mjs';
import { Exit } from './exit.mjs';

const TICKETS = 'tickets';
const TRUNK = 'main';
const REFUSED = 2;
const BUILDERS = 3;
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const ID = new RegExp(`^(?:${[...TICKET_PREFIXES, ...PARENT_PREFIXES].join('|')})-\\d+$`);
const PARENT = new RegExp(`^(?:${PARENT_PREFIXES.join('|')})-`);
const ROLE = /\b(builder|tester|designer|scout|healer|docs-agent|reviewer|conductor)(?:-\d+)?\b/i;
const NUMBERED_ROLE = /\b(builder|tester|designer|scout|healer|docs-agent|reviewer|conductor)-\d+\b/i;
const SMALL = /^small\b/i;
const UNCUT = /\buncut:.*[\p{L}\p{N}]/iu;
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
    ? { id, story: field('story'), size: field('size'), go: field('go') !== undefined, aside: field('aside') !== undefined, agent: field('agent')?.split(/\s/)[0], done: !EMPTY.test(proof) }
    : undefined;
}

// The tickets whose front matter holds a line, in a commit, or in the working tree where none is given.
function ticketsWith(line, folder, ref) {
  const found = lines(git('grep', '-l', '-E', ...(ref ? [] : ['--untracked']), `^${line}[[:space:]]*$`, ...(ref ? [ref] : []), '--', folder));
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

// Whether a ticket holds a Proof, in the working tree or on any branch.
function isFinished({ id, done }, folder) {
  const branches = lines(git('for-each-ref', '--format=%(refname)', 'refs/heads'));
  return done || branches.some((ref) => ticketsWith(`id: ${id}`, folder, ref).some((ticket) => ticket.done));
}

// The tickets a launch names, and those of each story it names, each once.
function ticketsOf(named, folder) {
  return [...new Map(named.flatMap((id) => ticketsWith(`${PARENT.test(id) ? 'story' : 'id'}: ${id}`, folder)).map((ticket) => [ticket.id, ticket])).values()];
}

// The builders at work: each with its tickets that have their go and are not finished.
function atWork(folder) {
  const builders = new Map();
  for (const ticket of ticketsWith('agent: *builder-[0-9]+.*', folder)) {
    if (ticket.go && !ticket.aside && !isFinished(ticket, folder)) {
      builders.set(ticket.agent, [...(builders.get(ticket.agent) ?? []), ticket.id]);
    }
  }
  return builders;
}

// Whether a launch starts a builder: the first role its name, its title or its description names, or the first
// role with a number in its brief's first line where those name none.
export function startsBuilder({ name, title, description, prompt }) {
  const roles = [name, title, description].map((text) => String(text ?? '').match(ROLE)?.[1]);
  const brief = String(prompt ?? '').trimStart().split('\n')[0].match(NUMBERED_ROLE)?.[1];
  return [...roles, brief].find(Boolean)?.toLowerCase() === 'builder';
}

const list = (found) => found.map(({ branch, tickets }) => `- ${branch}: ${tickets.join(', ')}`).join('\n');

function refuse(reason) {
  console.error(reason);
  throw new Exit(REFUSED);
}

function hook(config) {
  const input = JSON.parse(readFileSync(0, 'utf8') || '{}').tool_input ?? {};
  if (!startsBuilder(input)) {
    return;
  }
  const folder = `${config.folders?.docs ?? 'docs'}/development`;
  const named = ticketIds(input);
  const found = waiting(config);
  if (found.length > 0 && !found.some(({ tickets, stories }) => [...tickets, ...stories].some((id) => named.includes(id)))) {
    refuse(
      `Finished work waits to land, so no builder starts:\n${list(found)}\n` +
        'Land it first, then start the builder. A branch that cannot land soon is set aside with ' +
        '`aside: <reason>` in the front matter of its ticket on the trunk (Ready Work Goes First).',
    );
  }
  const given = ticketsOf(named, folder).filter(({ go }) => go);
  if (given.length === 0) {
    refuse(
      `${named.length > 0 ? `No ticket of ${named.join(', ')} is filed with its go` : 'The launch names no ticket'}, so no builder starts. ` +
        'File the work as a ticket, give it the go the director gave, and name it in the brief (Building A Ticket).',
    );
  }
  const large = given.filter((ticket) => !SMALL.test(ticket.size ?? '') && !UNCUT.test(ticket.size ?? '') && !isFinished(ticket, folder));
  if (large.length > 0) {
    refuse(
      `A builder starts on a small ticket alone:\n${large.map(({ id, size }) => `- ${id}: ${size ?? 'no size'}`).join('\n')}\n` +
        'Give it a size, and cut one that is not small into small ones first. One that cannot be cut says why in its ' +
        'front matter: `size: large, uncut: <reason>` (A Builder Starts On A Small Ticket).',
    );
  }
  const most = config.builders ?? BUILDERS;
  const others = [...atWork(folder)].filter(([, tickets]) => !tickets.some((id) => given.some((ticket) => ticket.id === id)));
  if (others.length >= most) {
    refuse(
      `${others.length} builders are at work, and the project runs ${most} at once:\n${others.map(([name, tickets]) => `- ${name}: ${tickets.join(', ')}`).join('\n')}\n` +
        'Help one of them finish and land. A builder that is gone is taken out of the `agent` field of its tickets. ' +
        'Only the director raises `builders` in coentrify.json (Agent Roles, How Many).',
    );
  }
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
