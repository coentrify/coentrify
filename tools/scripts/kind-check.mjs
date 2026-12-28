#!/usr/bin/env node
// The Kind Check: refuses the go of a ticket whose kind of thing has nothing accepted to follow.
//
// usage: kind-check.mjs          a step of the pre-commit hook
//        kind-check.mjs --list   prints each kind with its accepted example, or what it lacks
//
// Run from the root of a project on the tickets workflow. A ticket names what it makes in its "kind" field, several
// with commas, or "none". A kind stands once a page of the docs carries "kind: <kind>" and an "example" that links
// the accepted one. A ticket that makes the system of a kind says so with "system: <kind>".
//
// On a commit that gives a ticket its go, each of its kinds has to stand, or a ticket under its Depends On that is
// not archived makes the kind's system. A feature or a game ticket with no kind refuses as well. A ticket that had
// its go before is left alone, so a project is asked at its next go and never for its past.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { posix } from 'node:path';
import { PARENT_PREFIXES, TICKET_PREFIXES, finish, isEntryPoint, project, readObjects, stagedChanges } from './docs-checks.mjs';

const NAME = 'kind';
const RULE = '(Take It Apart Down To The Base)';
const TICKETS = 'tickets';
const NONE = 'none';
const LIST = '--list';
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const ID = new RegExp(`^(?:${TICKET_PREFIXES.join('|')})-\\d+$`);
const ANY_ID = new RegExp(`\\b(?:${[...TICKET_PREFIXES, ...PARENT_PREFIXES].join('|')})-\\d+\\b`, 'g');
const MAKES_THINGS = /^(?:FEAT|GAME)-/;
const DEPENDS = /^## Depends On[ \t]*$/m;
const ADDRESS = /\]\(([^)#\s]+)[^)]*\)/;
const WEB = /^https?:\/\//;

// What git prints, or nothing where it finds nothing.
function git(...args) {
  const { status, stdout } = spawnSync('git', ['-c', 'core.quotepath=false', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return status === 0 ? stdout : '';
}

function pageOf(path, text) {
  const front = text.match(FRONT)?.[1] ?? '';
  const field = (name) => front.match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'm'))?.[1].replace(/(?:^|\s)#.*$/, '').trim() || undefined;
  const names = (name) => (field(name) ?? '').replace(/^\[|\]$/g, '').split(',').map((one) => one.trim().toLowerCase()).filter(Boolean);
  const waits = text.split(DEPENDS)[1]?.split(/^## /m)[0] ?? '';
  return {
    path, id: field('id'), kinds: names('kind'), systems: names('system'), hasGo: /^go:[ \t]*\S/m.test(front),
    example: front.match(/^example:[ \t]*(.+)$/m)?.[1].trim(), dependsOn: waits.match(ANY_ID) ?? [],
  };
}

// The pages of a commit, or of the staged files where its name is empty.
const pagesOf = (commit, paths) => [...readObjects(paths.map((path) => `${commit}:${path}`))].map(([name, text]) => pageOf(name.slice(commit.length + 1), text.toString('utf8')));

// The pages of the docs that name a kind or a system, as the commit holds them.
function namedPages(docs) {
  return pagesOf('', git('grep', '--cached', '-l', '-E', '^(kind|system):', '--', docs).split('\n').filter(Boolean));
}

// The accepted example of a kind's page, or undefined where the page names none that is there.
function exampleOf({ path, example }, docs) {
  const address = example?.match(ADDRESS)?.[1] ?? example;
  if (address === undefined || WEB.test(address)) {
    return address;
  }
  const from = address.startsWith('/') ? posix.join(docs, address) : posix.join(posix.dirname(path), address);
  return [from, `${from}.md`].find((name) => existsSync(name));
}

// The kinds the docs know: each with its accepted example, and the open tickets that make its system.
function kindsOf(docs) {
  const work = `${docs}/development/`;
  const known = new Map();
  const entry = (kind) => known.get(kind) ?? known.set(kind, { makers: [] }).get(kind);
  for (const page of namedPages(docs)) {
    if (!page.path.startsWith(work)) {
      page.kinds.forEach((kind) => { entry(kind).example ??= exampleOf(page, docs); });
    } else if (!page.path.startsWith(`${work}archive/`) && page.id) {
      page.systems.forEach((kind) => entry(kind).makers.push(page.id));
    }
  }
  return known;
}

// The tickets that had their go in the last commit, wherever their pages stood then.
function hadGo(docs) {
  const found = git('grep', '-l', '-E', '^go:[[:space:]]*[^[:space:]]', 'HEAD', '--', docs).split('\n').filter(Boolean);
  return new Set(pagesOf('HEAD', found.map((name) => name.slice('HEAD:'.length))).filter(({ hasGo }) => hasGo).map(({ id }) => id));
}

function problemsOf(ticket, known) {
  const kinds = ticket.kinds.filter((kind) => kind !== NONE);
  if (ticket.kinds.length === 0 && ticket.systems.length === 0 && MAKES_THINGS.test(ticket.id)) {
    return [`${ticket.id} gets its go and names no kind of thing it makes. Add "kind: <kind>", or "kind: none" where it makes nothing new ${RULE}`];
  }
  return kinds
    .filter((kind) => !ticket.systems.includes(kind) && known.get(kind)?.example === undefined && !known.get(kind)?.makers.some((id) => ticket.dependsOn.includes(id)))
    .map((kind) =>
      `${ticket.id} gets its go, and its kind "${kind}" has no accepted example to follow. Either the kind's page in the docs says "kind: ${kind}" and links its "example:", ` +
      `once somebody accepted one, or a ticket with "system: ${kind}" comes first and stands under Depends On ${RULE}`);
}

if (isEntryPoint(import.meta.url)) {
  const { docs, workflow } = project();
  if (process.argv[2] === LIST) {
    for (const [kind, { example, makers }] of [...kindsOf(docs)].toSorted(([one], [other]) => one.localeCompare(other))) {
      console.log(`${kind}: ${example ?? (makers.length > 0 ? `made by ${makers.join(', ')}` : 'no accepted example')}`);
    }
  } else if (workflow === TICKETS) {
    const work = `${docs}/development/`;
    const staged = stagedChanges().map(({ path }) => path).filter((path) => path.startsWith(work) && !path.startsWith(`${work}archive/`) && path.endsWith('.md'));
    const ready = pagesOf('', staged).filter(({ id, hasGo }) => id !== undefined && ID.test(id) && hasGo);
    const before = ready.length > 0 ? hadGo(docs) : new Set();
    const tickets = ready.filter(({ id }) => !before.has(id));
    const known = tickets.length > 0 ? kindsOf(docs) : new Map();
    finish(NAME, tickets.flatMap((ticket) => problemsOf(ticket, known)));
  }
}
