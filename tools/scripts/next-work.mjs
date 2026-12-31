#!/usr/bin/env node
// Next Work: prints the work that waits for a builder in the order it is built (What Is Built Next).
//
// usage: next-work.mjs           prints the line
//        next-work.mjs --free    prints the free builder places and the first in line that could take them, or nothing
//
// Run from the root of a project on the tickets workflow. It reads the tickets that have their go, no Proof, no agent,
// no aside, no Question and no To Refine. A story stands once, by the best of its tickets, and a ticket outside a story
// by itself. Finished work that waits to land stands above the line. A story whose page names a story or a ticket under
// Depends On that has not landed is held back, and so is a ticket outside a story. What is held back stands below the
// line with what it waits on. On the flow each ticket stands by itself, once everything under it and all it waits on
// is done. On the tickets workflow a story waited on holds while a ticket of it with its go is open, or nothing of it is
// finished. The order: a priority
// of now that names the director's log entry or a red trunk, an update of coentrify while update is automatic, the parts of the plan in their order, each with all it waits
// on, a story that has begun, the priority, a bug before the
// rest, what the most stories wait on, what was asked for on the most days, and the oldest go. A ticket that is not small
// keeps its place and is marked to be cut first. Landed work with a rework still open is listed apart.
// The plan, plan.md in the development docs, holds the line: with parts under What Goes Now, what belongs to none of them
// is out of the line, unless the last part is the rest of the line, and what stands under What Does Not Start is out of it
// always, the first counted and the second listed (The Plan Page). Where less of the plan is ready than builder places are free, the tickets of
// it to make ready are named. No line names work outside the plan, since a name in a list of work reads as an offer.
// With --free nothing shows while every place is taken, nothing is in line, or finished work waits to land.
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { atWorkOf, isFlow, landsFirst, openWork, treeOf } from './flow.mjs';
import { GOES_NOW, PARENT, begunOn, isFinished, isSmall, momentOf, parentsOf, planOf, ticketsWith } from './tickets.mjs';
import { newer } from './update-watch.mjs';

// How many tickets a line about the plan names at most.
const NAMED = 5;
// The builders a project runs at once where coentrify.json says nothing.
const BUILDERS = 3;
export const placesOf = ({ builders = BUILDERS }) => builders;

const PRIORITIES = ['now', 'high', 'medium', 'low'];
const MEDIUM = PRIORITIES.indexOf('medium');
const ENTRY = /\d{4}-\d{2}-\d{2}#\d{4}/;
const RED = /\bis red\b/;
const REASON = new RegExp(`${ENTRY.source}|${RED.source}`);
const BUG = /^BUG-/;
const HEAL = /^HEAL-/;
const VERSION = /^\d+\.\d+\.\d+$/;
const AUTOMATIC = 'automatic';
// The place of an update of coentrify, before the parts of the plan.
const UPDATE = -1;
const UPDATE_NAME = 'the update of coentrify';

// An ask on the flow counts as cut once it has parts, which its tree says.
const isLarge = (ticket) => !(ticket.isSmall ?? isSmall(ticket));
const wordOf = ({ priority = '' }) => priority.split(/[\s,]/)[0].toLowerCase();
// A now that names neither the director's log entry nor a trunk that is red counts as no priority.
const isBareNow = (ticket) => wordOf(ticket) === 'now' && !REASON.test(ticket.priority);
export function rank(ticket) {
  const place = isBareNow(ticket) ? -1 : PRIORITIES.indexOf(wordOf(ticket));
  return place === -1 ? MEDIUM : place;
}

// Whether a ticket brings a newer coentrify into a project that updates with no other go.
const isUpdate = ({ id, coentrify = '' }, { version = '', update = AUTOMATIC }) =>
  update === AUTOMATIC && HEAL.test(id) && VERSION.test(version) && VERSION.test(coentrify) && newer(coentrify, version);

// Whether a place in the line stands there by the director's now or a red trunk.
export const isNow = ({ tickets }) => tickets.some((ticket) => rank(ticket) === 0);

// The tickets that hold back what waits on a story or a ticket. An empty list is a story with nothing finished yet, and
// undefined holds nothing.
function holdersOf(id, all) {
  if (!PARENT.test(id)) {
    return all.some((ticket) => ticket.id === id && !ticket.done) ? [id] : undefined;
  }
  // A rework redoes what has landed, so it holds nothing.
  const tickets = all.filter(({ story, rework }) => story === id && !rework);
  const open = tickets.filter(({ done, go }) => !done && go).map((ticket) => ticket.id);
  return open.length > 0 || (tickets.length > 0 && !tickets.some(({ done }) => done)) ? open : undefined;
}

// A ticket that names no entry was asked for once.
const askedOn = (tickets) => Math.max(1, ...tickets.map((ticket) => ticket.askedOn));

// The first value that tells two places apart decides.
function byKey({ key: one }, { key: other }) {
  const at = one.findIndex((value, index) => value !== other[index]);
  return at === -1 ? 0 : one[at] < other[at] ? -1 : 1;
}

// The plan held against the tickets: the place of the part a ticket belongs to, or undefined for one outside the plan, and
// the stop that holds a ticket, if any. What a ticket of a part waits on belongs to the part too. Without parts, or with
// parts that name no log entry, nothing is outside. An update of coentrify stands before the parts, whether they name it or
// not. A stop holds whatever the parts say.
function holdTo(folder, config, tickets, namesOf, waitsOn) {
  const { parts: written, stops, isNamed } = planOf(folder);
  const parts = isNamed ? written : [];
  const rest = parts.findIndex(({ isRest }) => isRest);
  const places = new Map();
  parts.forEach(({ ids }, place) => ids.filter((id) => !places.has(id)).forEach((id) => places.set(id, place)));
  const named = (ticket) => Math.min(parts.length, ...namesOf(ticket).map((name) => places.get(name) ?? parts.length));
  for (let isSettled = false; !isSettled; ) {
    isSettled = true;
    for (const ticket of tickets) {
      const place = named(ticket);
      for (const id of waitsOn(ticket).filter((name) => (places.get(name) ?? parts.length) > place)) {
        places.set(id, place);
        isSettled = false;
      }
    }
  }
  const placeOf = (ticket) => {
    if (isUpdate(ticket, config)) {
      return UPDATE;
    }
    const place = named(ticket);
    return place < parts.length || parts.length === 0 ? place : rest === -1 ? undefined : rest;
  };
  // The director's now starts what a stop holds where the words are later than the stop, and so does a red trunk.
  const isFreed = (ticket, { entry = '' }) => rank(ticket) === 0 && (RED.test(ticket.priority) || momentOf(ticket.priority.match(ENTRY)?.[0]) > momentOf(entry));
  const stopOf = (ticket) => stops.find((stop) => {
    const names = namesOf(ticket);
    const isHeld = names.some((name) => stop.ids.includes(name)) || stop.types.includes(ticket.id.split('-')[0]);
    return isHeld && !names.some((name) => stop.apart.includes(name)) && !isFreed(ticket, stop);
  });
  const isIn = (ticket) => placeOf(ticket) !== undefined || rank(ticket) === 0;
  return { parts, stopOf, isIn, placeOf: (ticket) => placeOf(ticket) ?? parts.length, nameOf: (place) => (place === UPDATE ? UPDATE_NAME : parts[place]?.isRest ? undefined : parts[place]?.name), isBare: written.length > 0 && !isNamed };
}

const byId = (one, other) => one.localeCompare(other, 'en', { numeric: true });

// What the plan keeps out of the line, and what stands in its own way: the tickets of its parts nobody can start on yet,
// the parts that name nothing filed, and whether nothing of it is left open.
function saysOf(plan, open, ready, isUnready, known) {
  const parts = plan.parts.filter(({ isRest }) => !isRest);
  const inParts = open.filter((ticket) => plan.placeOf(ticket) !== UPDATE && plan.nameOf(plan.placeOf(ticket)) !== undefined && !plan.stopOf(ticket));
  const stopped = Map.groupBy(ready.filter((ticket) => plan.stopOf(ticket)), (ticket) => plan.stopOf(ticket).name);
  return {
    isBare: plan.isBare, isHeldTo: plan.parts.length > 0, isOver: plan.parts.length > 0 && parts.length === plan.parts.length && inParts.length === 0,
    outside: ready.filter((ticket) => !plan.stopOf(ticket) && !plan.isIn(ticket)).map(({ id }) => id),
    stopped: [...stopped].map(([name, tickets]) => ({ name, tickets: tickets.map(({ id }) => id).toSorted(byId) })),
    unready: inParts.filter(isUnready).toSorted((one, other) => plan.placeOf(one) - plan.placeOf(other) || byId(one.id, other.id)).map(({ id }) => id),
    unfiled: parts.filter(({ ids }) => !ids.some((id) => known.has(id))).map(({ name }) => name),
  };
}

// The work with its go: in line for a builder, in its order, and held back with what it waits on. Each is a story or a
// ticket with the tickets left to build in it.
export function workOf(folder, config) {
  if (isFlow(config)) {
    return flowOf(folder, config);
  }
  const all = ticketsWith('id: *[A-Z]+-[0-9]+', folder);
  const parents = parentsOf(folder);
  const waits = new Map([...parents].map(([id, page]) => [id, page.waits]));
  const namesOf = ({ id, story, epic }) => [id, story, epic, parents.get(story)?.epic].filter(Boolean);
  const open = all.filter(({ archived, done }) => !archived && !done);
  const plan = holdTo(folder, config, open, namesOf, ({ dependsOn, story }) => [...dependsOn, ...(waits.get(story) ?? [])]);
  const ready = all.filter(({ archived, done, go, aside, isHeld }) => !archived && !done && go && !aside && !isHeld);
  const finished = new Set(ready.filter((ticket) => isFinished(ticket, folder)));
  const begun = new Set([...all.filter(({ done }) => done), ...finished].map(({ story }) => story).filter(Boolean));
  const waitedOn = (name, tickets) => [...waits.values()].filter((ids) => ids.includes(name) || tickets.some(({ id }) => ids.includes(id))).length;
  const groups = new Map();
  const waiting = ready.filter((ticket) => !finished.has(ticket));
  // A builder at work goes on, whatever the plan says since.
  for (const ticket of waiting.filter((one) => one.agent || (plan.isIn(one) && !plan.stopOf(one)))) {
    const name = ticket.story ?? ticket.id;
    groups.set(name, [...(groups.get(name) ?? []), ticket]);
  }
  const best = (tickets, value) => tickets.map(value).toSorted((one, other) => (one < other ? -1 : Number(one > other)))[0];
  const free = [...groups].filter(([, tickets]) => !tickets.some(({ agent }) => agent)).map(([name, tickets]) => {
    const names = PARENT.test(name) ? waits.get(name) ?? [] : tickets[0].dependsOn;
    return { name, tickets, waitsOn: names.map((id) => ({ id, holders: holdersOf(id, all) })).filter(({ holders }) => holders) };
  });
  const line = free
    .filter(({ waitsOn }) => waitsOn.length === 0)
    .map(({ name, tickets }) => ({
      name,
      tickets,
      branches: [...new Set(tickets.flatMap(({ id }) => begunOn(config).get(id) ?? []))],
      part: plan.nameOf(best(tickets, plan.placeOf)),
      key: [best(tickets, rank) === 0 ? 0 : 1, best(tickets, plan.placeOf), begun.has(name) ? 0 : 1, best(tickets, rank), tickets.some(({ id }) => BUG.test(id)) ? 0 : 1, -waitedOn(name, tickets), -askedOn(tickets), best(tickets, ({ since }) => since), name],
    }))
    .toSorted(byKey);
  const isUnready = (ticket) => !ticket.aside && !ticket.agent && (!ticket.go || ticket.isHeld) && !isFinished(ticket, folder);
  const says = saysOf(plan, open, waiting.filter(({ agent }) => !agent), isUnready, new Set([...parents.keys(), ...all.flatMap(namesOf)]));
  return { line, held: free.filter(({ waitsOn }) => waitsOn.length > 0), says, plan };
}

// The same on the flow, where each ticket stands by itself. What is held back says whether it waits on the director.
function flowOf(folder, config) {
  const tree = treeOf(folder);
  const work = openWork(tree, folder);
  const open = [...tree.values()].filter(({ isOver }) => !isOver);
  const plan = holdTo(folder, config, open, (ticket) => ticket.line, ({ waitsOn }) => waitsOn);
  const [free, held] = [work.free, work.held].map((tickets) => tickets.filter((ticket) => plan.isIn(ticket) && !plan.stopOf(ticket)));
  const begun = new Set([...tree.values()].filter(({ done }) => done).map(({ line }) => line.at(-1)));
  const line = free
    // A part is asked for with the ask it stands under.
    .map((ticket) => ({ ...ticket, askedOn: askedOn(ticket.line.map((id) => tree.get(id))) }))
    .map((ticket) => ({
      name: ticket.id,
      tickets: [ticket],
      branches: begunOn(config).get(ticket.id) ?? [],
      part: plan.nameOf(plan.placeOf(ticket)),
      key: [rank(ticket) === 0 ? 0 : 1, plan.placeOf(ticket), begun.has(ticket.line.at(-1)) ? 0 : 1, rank(ticket), BUG.test(ticket.id) ? 0 : 1, -ticket.setsFree.length, -ticket.askedOn, ticket.since, ticket.id],
    }))
    .toSorted(byKey);
  const nameOf = (id) => (tree.get(id)?.done ? `${id} (the director)` : id);
  const isUnready = (ticket) => !ticket.aside && !ticket.done && (!ticket.go || ticket.isHeld);
  const says = saysOf(plan, open, [...work.free, ...work.held], isUnready, new Set(tree.keys()));
  return { line, says, plan, held: held.map((ticket) => ({ name: ticket.id, tickets: [ticket], waitsOn: ticket.waitsOn.map((id) => ({ id: nameOf(id) })) })).toSorted((one, other) => one.name.localeCompare(other.name, 'en', { numeric: true })) };
}
export const inLine = (folder, config) => workOf(folder, config).line;

// What the plan says beside the line, in a line each: what keeps it from filling the free builder places.
function planLines({ line, says: { isBare, isHeldTo, isOver, unready, unfiled } }, free) {
  const ready = line.filter(({ part }) => part !== undefined).length;
  const isNothingReady = isHeldTo && !isOver && line.length === 0 && unready.length === 0 && free > 0;
  return [
    ...(isBare ? [`${GOES_NOW} in the plan names no log entry of the director's, so it holds nothing.`] : []),
    ...(isOver ? ["Nothing of the plan is left open. Write its next parts from the phase's goal, and tell the director."] : []),
    ...(ready < free && unready.length > 0 ? [`The plan has ${ready} ready for ${free} free builder ${free === 1 ? 'place' : 'places'}. Make ready next: ${someOf(unready)}`] : []),
    ...(isNothingReady ? [`Nothing of the plan is ready for the ${free === 1 ? 'free builder place' : `${free} free builder places`}.`] : []),
    ...unfiled.map((name) => `${name} names nothing that is filed. File its first tickets.`),
  ];
}
const someOf = (ids) => `${ids.slice(0, NAMED).join(', ')}${ids.length > NAMED ? ` and ${ids.length - NAMED} more` : ''}`;

// The lines that show the branches that wait to land.
export const list = (found) => found.map(({ branch, tickets }) => `- ${branch}: ${tickets.join(', ')}`).join('\n');

// The line that shows what one story or ticket is held back by.
function heldLineOf({ name, tickets, waitsOn }) {
  const count = PARENT.test(name) ? `, ${tickets.length} ${tickets.length === 1 ? 'ticket' : 'tickets'}` : '';
  const why = waitsOn.map(({ id, holders }) => (holders !== undefined && PARENT.test(id) ? `${id} (${holders.join(', ') || 'nothing finished yet'})` : id));
  return `- ${name}${count}: waits on ${why.join(', ')}`;
}

// The builders at work: each with its tickets that have their go and are not finished.
export function buildersAtWork(folder, config) {
  if (isFlow(config)) {
    return atWorkOf(treeOf(folder), folder);
  }
  const held = ticketsWith('agent: *builder-[0-9]+.*', folder).filter((ticket) => ticket.go && !ticket.aside && !isFinished(ticket, folder));
  return new Map([...Map.groupBy(held, ({ agent }) => agent)].map(([agent, tickets]) => [agent, tickets.map(({ id }) => id)]));
}

// The free places and what could take them, for the last lines of a landing. A builder starts on nothing while finished
// work waits to land, so nothing is said then.
export function freePlaces(folder, config) {
  const places = placesOf(config);
  const free = places - buildersAtWork(folder, config).size;
  if (free <= 0 || landsFirst(config).length > 0) {
    return '';
  }
  const work = workOf(folder, config);
  const line = work.line.slice(0, free);
  const next = line.length > 0 ? [`${free} of ${places} builder places ${free === 1 ? 'is' : 'are'} free, and next in line:\n${line.map(lineOf).join('\n')}`] : [];
  return [...next, ...planLines(work, free)].join('\n');
}

// What came back after it was done: each landed ticket with its reworks still open.
export function cameBackOf(folder) {
  const open = ticketsWith('rework: *[A-Z]+-[0-9]+', folder).filter(({ archived, done }) => !archived && !done);
  return [...Map.groupBy(open, ({ rework }) => rework)].map(([id, tickets]) => ({ id, tickets: tickets.map((ticket) => ticket.id) }));
}

// The line that shows one place in the order.
export function lineOf({ name, tickets, branches, part }, index) {
  const notes = [
    ...(part ? [`for: ${part}`] : []),
    ...(tickets.length > 1 || tickets[0].id !== name ? [tickets.map(({ id }) => id).join(', ')] : []),
    ...(tickets.some(isLarge) ? [`cut it first: ${tickets.filter(isLarge).map(({ id, size }) => `${id} is ${size ?? 'of no size'}`).join(', ')}`] : []),
    ...(askedOn(tickets) > 1 ? [`asked on ${askedOn(tickets)} days`] : []),
    ...(branches.length > 0 ? [`begun on ${branches.join(', ')}`] : []),
    ...tickets.filter(isBareNow).map(({ id }) => `${id} says now and names no log entry of the director's`),
  ];
  return `${index + 1}. ${name}${notes.length > 0 ? ` - ${notes.join(' - ')}` : ''}`;
}

// Prints the line, with what lands first above it, and what is held back and what came back below it.
function printLine(folder, config) {
  const work = workOf(folder, config);
  const { line, held, says } = work;
  const plan = planLines(work, placesOf(config) - buildersAtWork(folder, config).size);
  const cameBack = cameBackOf(folder);
  const found = landsFirst(config);
  const parts = [
    ...(found.length > 0 ? [`Lands first:\n${list(found)}`] : []),
    ...(line.length > 0 ? [line.map(lineOf).join('\n')] : []),
    ...(plan.length > 0 ? [plan.join('\n')] : []),
    ...(held.length > 0 ? [`Held back:\n${held.map(heldLineOf).join('\n')}`] : []),
    ...(says.stopped.length > 0 ? [`Does not start:\n${says.stopped.map(({ name, tickets }) => `- ${name}: ${tickets.join(', ')}`).join('\n')}`] : []),
    ...(says.outside.length > 0 ? [`${says.outside.length} ${says.outside.length === 1 ? 'ticket with its go stands' : 'tickets with their go stand'} outside the plan.`] : []),
    ...(cameBack.length > 0 ? [`Came back after it was done:\n${cameBack.map(({ id, tickets }) => `- ${id}: ${tickets.join(', ')}`).join('\n')}`] : []),
  ];
  console.log(parts.join('\n\n') || 'Nothing with its go waits for a builder.');
}

if (isEntryPoint(import.meta.url)) {
  const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
  const folder = `${config.folders?.docs ?? 'docs'}/development`;
  if (process.argv[2] === '--free') {
    const free = freePlaces(folder, config);
    if (free) {
      console.log(free);
    }
  } else {
    printLine(folder, config);
  }
}
