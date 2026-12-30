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
// of now that names the director's log entry or a red trunk, what the director put first in the roadmap with all it waits
// on, a story that has begun, the priority, a bug before the
// rest, what the most stories wait on, what was asked for on the most days, and the oldest go. A ticket that is not small
// keeps its place and is marked to be cut first. Landed work with a rework still open is listed apart. Where less of what
// comes first is ready than builder places are free, the tickets of it to make ready are named.
// With --free nothing shows while every place is taken, nothing is in line, or finished work waits to land.
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { atWorkOf, isFlow, landsFirst, openWork, treeOf } from './flow.mjs';
import { PARENT, begunOn, firstOf, isFinished, isSmall, parentsOf, ticketsWith } from './tickets.mjs';

// How many tickets to make ready are named at once.
const NAMED = 5;
// The builders a project runs at once where coentrify.json says nothing.
const BUILDERS = 3;
export const placesOf = ({ builders = BUILDERS }) => builders;

const PRIORITIES = ['now', 'high', 'medium', 'low'];
const MEDIUM = PRIORITIES.indexOf('medium');
const REASON = /\d{4}-\d{2}-\d{2}#\d{4}|\bis red\b/;
const BUG = /^BUG-/;

// An ask on the flow counts as cut once it has parts, which its tree says.
const isLarge = (ticket) => !(ticket.isSmall ?? isSmall(ticket));
const wordOf = ({ priority = '' }) => priority.split(/[\s,]/)[0].toLowerCase();
// A now that names neither the director's log entry nor a trunk that is red counts as no priority.
const isBareNow = (ticket) => wordOf(ticket) === 'now' && !REASON.test(ticket.priority);
export function rank(ticket) {
  const place = isBareNow(ticket) ? -1 : PRIORITIES.indexOf(wordOf(ticket));
  return place === -1 ? MEDIUM : place;
}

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

// The step of the director's order a ticket belongs to, by its place, or the number of steps for a ticket in none. What a
// ticket of a step waits on belongs to the step too. An order that names no log entry has no steps.
function orderOf(folder, tickets, namesOf, waitsOn) {
  const { steps: written, isNamed } = firstOf(folder);
  const steps = isNamed ? written : [];
  const places = new Map();
  steps.forEach(({ ids }, place) => ids.filter((id) => !places.has(id)).forEach((id) => places.set(id, place)));
  const placeOf = (ticket) => Math.min(steps.length, ...namesOf(ticket).map((name) => places.get(name) ?? steps.length));
  for (let isSettled = false; !isSettled; ) {
    isSettled = true;
    for (const ticket of tickets) {
      const place = placeOf(ticket);
      for (const id of waitsOn(ticket).filter((name) => (places.get(name) ?? steps.length) > place)) {
        places.set(id, place);
        isSettled = false;
      }
    }
  }
  return { steps, placeOf, isBare: written.length > 0 && !isNamed };
}

// What stands in the way of the director's order: the tickets of it nobody can start on yet, by its steps, and the steps
// that name nothing filed.
function gapsOf({ steps, placeOf, isBare }, open, known) {
  const unready = open.filter((ticket) => placeOf(ticket) < steps.length).toSorted((one, other) => placeOf(one) - placeOf(other) || one.id.localeCompare(other.id, 'en', { numeric: true }));
  return { isBare, hasSteps: steps.length > 0, unready: unready.map(({ id }) => id), unfiled: steps.filter(({ ids }) => !ids.some((id) => known.has(id))).map(({ name }) => name) };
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
  const order = orderOf(folder, open, namesOf, ({ dependsOn, story }) => [...dependsOn, ...(waits.get(story) ?? [])]);
  const ready = all.filter(({ archived, done, go, aside, isHeld }) => !archived && !done && go && !aside && !isHeld);
  const finished = new Set(ready.filter((ticket) => isFinished(ticket, folder)));
  const begun = new Set([...all.filter(({ done }) => done), ...finished].map(({ story }) => story).filter(Boolean));
  const waitedOn = (name, tickets) => [...waits.values()].filter((ids) => ids.includes(name) || tickets.some(({ id }) => ids.includes(id))).length;
  const groups = new Map();
  for (const ticket of ready.filter((one) => !finished.has(one))) {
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
      isNow: best(tickets, rank) === 0,
      first: order.steps[best(tickets, order.placeOf)]?.name,
      key: [best(tickets, rank) === 0 ? 0 : 1, best(tickets, order.placeOf), begun.has(name) ? 0 : 1, best(tickets, rank), tickets.some(({ id }) => BUG.test(id)) ? 0 : 1, -waitedOn(name, tickets), -askedOn(tickets), best(tickets, ({ since }) => since), name],
    }))
    .toSorted(byKey);
  const unready = open.filter((ticket) => !ticket.aside && !ticket.agent && (!ticket.go || ticket.isHeld) && !isFinished(ticket, folder));
  return { line, held: free.filter(({ waitsOn }) => waitsOn.length > 0), gaps: gapsOf(order, unready, new Set([...parents.keys(), ...all.flatMap(namesOf)])) };
}

// The same on the flow, where each ticket stands by itself. What is held back says whether it waits on the director.
function flowOf(folder, config) {
  const tree = treeOf(folder);
  const { free, held } = openWork(tree, folder);
  const open = [...tree.values()].filter(({ isOver }) => !isOver);
  const order = orderOf(folder, open, (ticket) => ticket.line, ({ waitsOn }) => waitsOn);
  const begun = new Set([...tree.values()].filter(({ done }) => done).map(({ line }) => line.at(-1)));
  const line = free
    // A part is asked for with the ask it stands under.
    .map((ticket) => ({ ...ticket, askedOn: askedOn(ticket.line.map((id) => tree.get(id))) }))
    .map((ticket) => ({
      name: ticket.id,
      tickets: [ticket],
      branches: begunOn(config).get(ticket.id) ?? [],
      isNow: rank(ticket) === 0,
      first: order.steps[order.placeOf(ticket)]?.name,
      key: [rank(ticket) === 0 ? 0 : 1, order.placeOf(ticket), begun.has(ticket.line.at(-1)) ? 0 : 1, rank(ticket), BUG.test(ticket.id) ? 0 : 1, -ticket.setsFree.length, -ticket.askedOn, ticket.since, ticket.id],
    }))
    .toSorted(byKey);
  const nameOf = (id) => (tree.get(id)?.done ? `${id} (the director)` : id);
  const gaps = gapsOf(order, open.filter((ticket) => !ticket.aside && !ticket.done && (!ticket.go || ticket.isHeld)), new Set(tree.keys()));
  return { line, gaps, held: held.map((ticket) => ({ name: ticket.id, tickets: [ticket], waitsOn: ticket.waitsOn.map((id) => ({ id: nameOf(id) })) })).toSorted((one, other) => one.name.localeCompare(other.name, 'en', { numeric: true })) };
}
export const inLine = (folder, config) => workOf(folder, config).line;

// What keeps the director's order from filling the free builder places, in a line each.
function gapLines({ line, gaps: { isBare, hasSteps, unready, unfiled } }, free, places) {
  const ready = line.filter(({ first }) => first !== undefined).length;
  const more = unready.length > NAMED ? ` and ${unready.length - NAMED} more` : '';
  return [
    ...(isBare ? ["First in the roadmap names no log entry of the director's, so it counts for nothing."] : []),
    ...(hasSteps && ready < free && unready.length > 0 ? [`What comes first has ${ready} ready for ${free} free builder ${places === 1 ? 'place' : 'places'}. Make ready next: ${unready.slice(0, NAMED).join(', ')}${more}`] : []),
    ...unfiled.map((name) => `${name} names nothing that is filed. File its first tickets.`),
  ];
}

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
  return [...next, ...gapLines(work, free, places)].join('\n');
}

// What came back after it was done: each landed ticket with its reworks still open.
export function cameBackOf(folder) {
  const open = ticketsWith('rework: *[A-Z]+-[0-9]+', folder).filter(({ archived, done }) => !archived && !done);
  return [...Map.groupBy(open, ({ rework }) => rework)].map(([id, tickets]) => ({ id, tickets: tickets.map((ticket) => ticket.id) }));
}

// The line that shows one place in the order.
export function lineOf({ name, tickets, branches, first }, index) {
  const notes = [
    ...(first ? [`first: ${first}`] : []),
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
  const { line, held } = work;
  const places = placesOf(config);
  const gaps = gapLines(work, places - buildersAtWork(folder, config).size, places);
  const cameBack = cameBackOf(folder);
  const found = landsFirst(config);
  const parts = [
    ...(found.length > 0 ? [`Lands first:\n${list(found)}`] : []),
    ...(line.length > 0 ? [line.map(lineOf).join('\n')] : []),
    ...(gaps.length > 0 ? [gaps.join('\n')] : []),
    ...(held.length > 0 ? [`Held back:\n${held.map(heldLineOf).join('\n')}`] : []),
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
