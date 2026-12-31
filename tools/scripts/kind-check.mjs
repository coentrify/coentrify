#!/usr/bin/env node
// The Kind Check: refuses the go of a ticket whose kind of thing has nothing accepted to follow.
//
// usage: kind-check.mjs          a step of the pre-commit hook
//        kind-check.mjs --list   prints each kind with its accepted example, or what it lacks, and what is asked of it
//
// Run from the root of a project on the tickets workflow. A ticket names what it makes in its "kind" field, several
// with commas, or "none". A kind stands once a page of the docs carries "kind: <kind>" and an "example" that links
// the accepted one. A ticket that makes the system of a kind says so with "system: <kind>".
//
// On a commit that gives a ticket its go, each of its kinds has to stand, or a ticket under its Depends On that is
// not archived makes the kind's system. A second open ticket for the system of one kind refuses, unless one waits on
// the other (One Line Per Kind). A feature or a game ticket with no kind refuses as well, and so does a feature tagged
// "screen" that links no knowledge page of the docs, unless it waits on a ticket tagged "screen" that ends in a decided
// page, a docs ticket, a spike or a game's design ticket, which works the screen out (Making And Using Are Separate Tickets: Adding To A Thing). A ticket that had
// its go before is left alone, so a project is asked at its next go and never for its past.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { posix } from 'node:path';
import { isKnowledgePage, isOnTickets, PARENT_PREFIXES, TICKET_PREFIXES, finish, isEntryPoint, project, readObjects, stagedChanges } from './docs-checks.mjs';

const NAME = 'kind';
const RULE = '(Take It Apart Down To The Base)';
const ONE_LINE = '(One Line Per Kind)';
const ADDS = '(Making And Using Are Separate Tickets: Adding To A Thing)';
const NONE = 'none';
const SCREEN = 'screen';
const LIST = '--list';
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const ID = new RegExp(`^(?:${TICKET_PREFIXES.join('|')})-\\d+$`);
const ANY_ID = new RegExp(`\\b(?:${[...TICKET_PREFIXES, ...PARENT_PREFIXES].join('|')})-\\d+\\b`, 'g');
const MAKES_THINGS = /^(?:FEAT|GAME)-/;
const BUILDS = /^FEAT-/;
// The types that end in what was found out or decided, a game's design tickets among them.
const WORKS_OUT = /^(?:DOCS|SPIKE|GAME|LORE)-/;
const DEPENDS = /^## Depends On[ \t]*$/m;
const SOURCE = /^## Source[ \t]*$/m;
const ADDRESS = /\]\(([^)#\s]+)[^)]*\)/;
const EVERY_ADDRESS = new RegExp(ADDRESS, 'g');
const TITLE = /^# (.+)$/m;
const WEB = /^https?:\/\//;

// What git prints, or nothing where it finds nothing.
function git(...args) {
  const { status, stdout } = spawnSync('git', ['-c', 'core.quotepath=false', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return status === 0 ? stdout : '';
}

// The addresses a page links, those under its Source heading left out, since they say where an ask came from.
function linksOf(text) {
  const [before, source = ''] = text.split(SOURCE);
  const after = source.search(/^## /m);
  return [...`${before}${after === -1 ? '' : source.slice(after)}`.matchAll(EVERY_ADDRESS)].map((match) => match[1]).filter((address) => !WEB.test(address));
}

function pageOf(path, text) {
  const front = text.match(FRONT)?.[1] ?? '';
  const field = (name) => front.match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'm'))?.[1].replace(/(?:^|\s)#.*$/, '').trim() || undefined;
  const names = (name) => (field(name) ?? '').replace(/^\[|\]$/g, '').split(',').map((one) => one.trim().toLowerCase()).filter(Boolean);
  const waits = text.split(DEPENDS)[1]?.split(/^## /m)[0] ?? '';
  return {
    path, id: field('id'), parent: field('parent'), title: text.match(TITLE)?.[1].trim(), kinds: names('kind'), systems: names('system'), tags: names('tags'), hasGo: /^(?:go|parent):[ \t]*\S/m.test(front),
    example: front.match(/^example:[ \t]*(.+)$/m)?.[1].trim(), dependsOn: waits.match(ANY_ID) ?? [], links: linksOf(text),
  };
}

// The pages of a commit, or of the staged files where its name is empty.
const pagesOf = (commit, paths) => [...readObjects(paths.map((path) => `${commit}:${path}`))].map(([name, text]) => pageOf(name.slice(commit.length + 1), text.toString('utf8')));

// The pages of the docs that name a kind or a system, as the commit holds them.
function namedPages(docs) {
  return pagesOf('', git('grep', '--cached', '-l', '-E', '^(kind|system):', '--', docs).split('\n').filter(Boolean));
}

// Where in the repository an address of a page leads, from the wiki's root or from the page.
const placeOf = (address, path, docs) => (address.startsWith('/') ? posix.join(docs, address) : posix.join(posix.dirname(path), address));

// The accepted example of a kind's page, or undefined where the page names none that is there.
function exampleOf({ path, example }, docs) {
  const address = example?.match(ADDRESS)?.[1] ?? example;
  if (address === undefined || WEB.test(address)) {
    return address;
  }
  const from = placeOf(address, path, docs);
  return [from, `${from}.md`].find((name) => existsSync(name));
}

// Whether a ticket links a knowledge page that is there, by its file, its address in the wiki or its folder.
function linksDesign({ path, links }, { docs, standards }) {
  return links.some((address) => {
    const from = placeOf(address, path, docs).replace(/\/$/, '');
    return [from, `${from}.md`, `${from}/overview.md`].some((name) => isKnowledgePage(name, docs, standards) && existsSync(name));
  });
}

// The open tickets tagged as a screen that end in a decided page, each of which works one out.
function screensAtWork(docs) {
  const work = `${docs}/development/`;
  const found = git('grep', '--cached', '-l', '-E', `^tags:.*${SCREEN}`, '--', work).split('\n').filter((path) => path && !path.startsWith(`${work}archive/`));
  return pagesOf('', found).filter(({ id, tags }) => WORKS_OUT.test(id ?? '') && tags.includes(SCREEN));
}

// A ticket that builds on a screen with no page that says how the screen works, and waits on nobody who writes it.
function screenProblem(ticket, settings) {
  if (!BUILDS.test(ticket.id) || !ticket.tags.includes(SCREEN) || ticket.systems.length > 0 || linksDesign(ticket, settings)) {
    return [];
  }
  if (screensAtWork(settings.docs).some(({ id, parent }) => ticket.dependsOn.includes(id) || parent === ticket.id)) {
    return [];
  }
  return [`${ticket.id} gets its go to build on a screen, and links no page of the docs that says how that screen works. Link the page, or have the screen ` +
    `worked out first, by a docs, a spike or a design ticket with "tags: ${SCREEN}" under Depends On ${ADDS}`];
}

// The kinds the docs know: each with its accepted example, the open tickets that make its system and those that ask for one.
function kindsOf(docs) {
  const work = `${docs}/development/`;
  const known = new Map();
  const entry = (kind) => known.get(kind) ?? known.set(kind, { makers: [], asked: [] }).get(kind);
  for (const page of namedPages(docs)) {
    if (!page.path.startsWith(work)) {
      page.kinds.forEach((kind) => { entry(kind).example ??= exampleOf(page, docs); });
    } else if (!page.path.startsWith(`${work}archive/`) && page.id) {
      page.systems.forEach((kind) => entry(kind).makers.push(page));
      page.kinds.filter((kind) => kind !== NONE).forEach((kind) => entry(kind).asked.push(page));
    }
  }
  return known;
}

// The tickets that had their go, or stood under one that brings it, in the last commit, wherever their pages stood then.
function hadGo(docs) {
  const found = git('grep', '-l', '-E', '^(go|parent):[[:space:]]*[^[:space:]]', 'HEAD', '--', docs).split('\n').filter(Boolean);
  return new Set(pagesOf('HEAD', found.map((name) => name.slice('HEAD:'.length))).filter(({ hasGo }) => hasGo).map(({ id }) => id));
}

// Whether a ticket waits on another one, itself or through the ones it waits on.
function waitsOn(ticket, id, tickets, seen = new Set()) {
  return ticket.dependsOn.some((name) => {
    if (name === id || seen.has(name)) {
      return name === id;
    }
    seen.add(name);
    return tickets.some((one) => one.id === name && waitsOn(one, id, tickets, seen));
  });
}

// The other open tickets that make the system of a kind beside this one, neither waiting on the other.
function rivalsOf(ticket, kind, known) {
  const makers = known.get(kind)?.makers ?? [];
  return makers.filter((other) => other.id !== ticket.id && !waitsOn(ticket, other.id, makers) && !waitsOn(other, ticket.id, makers)).map(({ id }) => id);
}

function problemsOf(ticket, known) {
  const kinds = ticket.kinds.filter((kind) => kind !== NONE);
  if (ticket.kinds.length === 0 && ticket.systems.length === 0 && MAKES_THINGS.test(ticket.id)) {
    return [`${ticket.id} gets its go and names no kind of thing it makes. Add "kind: <kind>", or "kind: none" where it makes nothing new ${RULE}`];
  }
  const doubles = ticket.systems.map((kind) => [kind, rivalsOf(ticket, kind, known)]).filter(([, rivals]) => rivals.length > 0).map(([kind, rivals]) =>
    `${ticket.id} gets its go to make the system of the kind "${kind}", and ${rivals.join(', ')} makes that already. Bring what this one asks to the first, ` +
      `or put the first under Depends On where this is its next step ${ONE_LINE}`);
  return doubles.concat(kinds
    .filter((kind) => !ticket.systems.includes(kind) && known.get(kind)?.example === undefined && !known.get(kind)?.makers.some(({ id, parent }) => ticket.dependsOn.includes(id) || parent === ticket.id))
    .map((kind) =>
      `${ticket.id} gets its go, and its kind "${kind}" has no accepted example to follow. Either the kind's page in the docs says "kind: ${kind}" and links its "example:", ` +
      `once somebody accepted one, or a ticket with "system: ${kind}" comes first and stands under Depends On ${RULE}`));
}

if (isEntryPoint(import.meta.url)) {
  const { docs, standards, workflow } = project();
  if (process.argv[2] === LIST) {
    for (const [kind, { example, makers, asked }] of [...kindsOf(docs)].toSorted(([one], [other]) => one.localeCompare(other))) {
      console.log(`${kind}: ${example ?? (makers.length > 0 ? `made by ${makers.map(({ id }) => id).join(', ')}` : 'no accepted example')}` +
        (asked.length > 0 ? `, asked for: ${asked.map(({ id, title }) => `${id} ${title}`).join(', ')}` : ''));
    }
  } else if (isOnTickets({ workflow })) {
    const work = `${docs}/development/`;
    const staged = stagedChanges().map(({ path }) => path).filter((path) => path.startsWith(work) && !path.startsWith(`${work}archive/`) && path.endsWith('.md'));
    const ready = pagesOf('', staged).filter(({ id, hasGo }) => id !== undefined && ID.test(id) && hasGo);
    const before = ready.length > 0 ? hadGo(docs) : new Set();
    const tickets = ready.filter(({ id }) => !before.has(id));
    const known = tickets.length > 0 ? kindsOf(docs) : new Map();
    finish(NAME, tickets.flatMap((ticket) => [...problemsOf(ticket, known), ...screenProblem(ticket, { docs, standards })]));
  }
}
