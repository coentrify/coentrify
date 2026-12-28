#!/usr/bin/env node
// Next Work: prints the work that waits for a builder in the order it is built (What Is Built Next).
//
// usage: next-work.mjs
//
// Run from the root of a project on the tickets workflow. It reads the tickets that have their go, no Proof, no agent,
// no aside, no Question and no To Refine. A story stands once, by the best of its tickets, and a ticket outside a story
// by itself. A story whose page names a story under Depends On that has not landed is left out. The order: a priority
// of now that names the director's log entry or a red trunk, a story that has begun, the priority, a bug before the
// rest, what the most stories wait on, and the oldest go. A ticket that is not small keeps its place and is marked to be cut first.
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { PARENT, dependsOn, git, isFinished, isSmall, lines, ticketsWith } from './tickets.mjs';

const PRIORITIES = ['now', 'high', 'medium', 'low'];
const MEDIUM = PRIORITIES.indexOf('medium');
const REASON = /\d{4}-\d{2}-\d{2}#\d{4}|\bis red\b/;
const BUG = /^BUG-/;
const PARENT_ID = 'id: *(STORY|EPIC)-[0-9]+';

const wordOf = ({ priority = '' }) => priority.split(/[\s,]/)[0].toLowerCase();
// A now that names neither the director's log entry nor a trunk that is red counts as no priority.
const isBareNow = (ticket) => wordOf(ticket) === 'now' && !REASON.test(ticket.priority);
function rank(ticket) {
  const place = isBareNow(ticket) ? -1 : PRIORITIES.indexOf(wordOf(ticket));
  return place === -1 ? MEDIUM : place;
}

// The stories each story's page waits on.
function waitsOf(folder) {
  const pages = lines(git('grep', '-l', '-E', '--untracked', `^${PARENT_ID}[[:space:]]*$`, '--', folder)).filter((path) => existsSync(path));
  return new Map(pages.map((path) => {
    const text = readFileSync(path, 'utf8');
    return [text.match(/^id:[ \t]*(\S+)/m)[1], dependsOn(text).filter((id) => PARENT.test(id))];
  }));
}

// The work that waits for a builder, in its order: each story or ticket with the tickets left to build in it.
export function inLine(folder) {
  const all = ticketsWith('id: *[A-Z]+-[0-9]+', folder);
  const waits = waitsOf(folder);
  // A blocker has landed once each of its tickets is finished on the trunk, a rework apart.
  const unfinished = new Set(all.filter(({ done, rework }) => !done && !rework).map(({ story }) => story).filter(Boolean));
  const ready = all.filter(({ done, go, aside, isHeld }) => !done && go && !aside && !isHeld);
  const finished = new Set(ready.filter((ticket) => isFinished(ticket, folder)));
  const begun = new Set([...all.filter(({ done }) => done), ...finished].map(({ story }) => story).filter(Boolean));
  const waitedOn = (name) => [...waits.values()].filter((ids) => ids.includes(name)).length;
  const groups = new Map();
  for (const ticket of ready.filter((one) => !finished.has(one))) {
    const name = ticket.story ?? ticket.id;
    groups.set(name, [...(groups.get(name) ?? []), ticket]);
  }
  const best = (tickets, value) => tickets.map(value).toSorted((one, other) => (one < other ? -1 : Number(one > other)))[0];
  return [...groups]
    .filter(([name, tickets]) => !tickets.some(({ agent }) => agent) && !(waits.get(name) ?? []).some((id) => unfinished.has(id)))
    .map(([name, tickets]) => ({
      name,
      tickets,
      key: [best(tickets, rank) === 0 ? 0 : 1, begun.has(name) ? 0 : 1, best(tickets, rank), tickets.some(({ id }) => BUG.test(id)) ? 0 : 1, -waitedOn(name), best(tickets, ({ since }) => since), name],
    }))
    .toSorted((one, other) => {
      const at = one.key.findIndex((value, index) => value !== other.key[index]);
      return at === -1 ? 0 : one.key[at] < other.key[at] ? -1 : 1;
    });
}

// The line that shows one place in the order.
export function lineOf({ name, tickets }, index) {
  const notes = [
    ...(tickets.length > 1 || tickets[0].id !== name ? [tickets.map(({ id }) => id).join(', ')] : []),
    ...(tickets.some((ticket) => !isSmall(ticket)) ? [`cut it first: ${tickets.filter((ticket) => !isSmall(ticket)).map(({ id, size }) => `${id} is ${size ?? 'of no size'}`).join(', ')}`] : []),
    ...tickets.filter(isBareNow).map(({ id }) => `${id} says now and names no log entry of the director's`),
  ];
  return `${index + 1}. ${name}${notes.length > 0 ? ` - ${notes.join(' - ')}` : ''}`;
}

if (isEntryPoint(import.meta.url)) {
  const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
  const line = inLine(`${config.folders?.docs ?? 'docs'}/development`);
  console.log(line.length > 0 ? line.map(lineOf).join('\n') : 'Nothing with its go waits for a builder.');
}
