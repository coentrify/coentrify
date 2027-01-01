#!/usr/bin/env node
// The Plan Check: holds the plan where every session reads it, in a shape a script can read (The Plan Page).
//
// usage: plan-check.mjs            reads the working tree
//        plan-check.mjs --staged   a step of the pre-commit hook: reads what is staged, and ends at once where the
//                                  commit touches neither the plan nor the entry point
//        plan-check.mjs --not-built [page or folder ...]   prints the tickets behind the marks for parts not built yet
//                                  that no line of the plan names, on those knowledge pages or on all of them
//
// Run from the root of the project. The plan is plan.md in the development docs. The check fails when no entry point
// imports it, CLAUDE.md or an AGENTS.md that one imports. An AGENTS.md alone, whose app may import nothing, names it by its
// path instead. On the tickets workflow and the flow it also fails for a plan past 50 lines, for one without What Goes Now
// or What Does Not Start, for parts whose section names no log entry of the director's, and for a stop that names none.
// Where the plan names the stages of the user's journey, a plan that passes says which stage no part serves.
import { existsSync, readFileSync } from 'node:fs';
import { finish, git, isKnowledgePage, isOnTickets, project, proseLines, stagedPaths, stagedText } from './docs-checks.mjs';
import { rank } from './next-work.mjs';
import { GOES_NOW, STARTS_NOT, idsIn, readPlan, ticketsWith } from './tickets.mjs';

const MOST = 50;
const CLAUDE = 'CLAUDE.md';
const AGENTS = 'AGENTS.md';
const PAGE = '(The Plan Page)';
const FENCE = /^```[\s\S]*?^```[ \t]*$/gm;
const NOT_BUILT = '--not-built';
const MARK = /not yet implemented/i;
const TITLE = /^# (.+)$/m;

const isStaged = process.argv.includes('--staged');
const notBuiltAt = process.argv.indexOf(NOT_BUILT);
const config = project();
const plan = `${config.docs}/development/plan.md`;

function textOf(path) {
  if (isStaged) {
    return git(['ls-files', '--', path]).trim() === '' ? undefined : stagedText(path);
  }
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
}
const imports = (text, path) => text.replace(FENCE, '').split('\n').some((line) => [`@${path}`, `@./${path}`].includes(line.trim()));

// What keeps the plan from every session.
function entryProblems() {
  const [claude, agents] = [CLAUDE, AGENTS].map(textOf);
  if (claude === undefined && agents === undefined) {
    return [`The project has no entry point, so no session reads ${plan} ${PAGE}`];
  }
  if (claude === undefined) {
    return agents.includes(plan) ? [] : [`${AGENTS} names ${plan} nowhere. Have it say to read the plan at the start and after a compaction ${PAGE}`];
  }
  const isImported = imports(claude, plan) || (imports(claude, AGENTS) && agents !== undefined && imports(agents, plan));
  return isImported ? [] : [`${CLAUDE} does not import the plan. Give it a line of its own: @${plan} ${PAGE}`];
}

// What keeps the plan from being read as one.
function pageProblems(text) {
  const { parts, stops, isNamed } = readPlan(text);
  const count = text.trimEnd().split('\n').length;
  const lacking = [GOES_NOW, STARTS_NOT].filter((heading) => !new RegExp(`^## ${heading}[ \\t]*$`, 'm').test(text));
  return [
    ...(count > MOST ? [`${plan} holds ${count} lines, and every session loads it. Keep it to ${MOST}: what a part needs stands in its tickets ${PAGE}`] : []),
    ...lacking.map((heading) => `${plan} lacks its heading ${heading}. An empty one holds a dash ${PAGE}`),
    ...(parts.length > 0 && !isNamed ? [`${GOES_NOW} in ${plan} names no log entry of the director's, so it holds nothing ${PAGE}`] : []),
    ...stops.filter(({ entry }) => entry === undefined).map(({ name }) => `"${name}" under ${STARTS_NOT} in ${plan} names no log entry of the director's ${PAGE}`),
  ];
}

// The stages of the user's journey no part serves. A stage can wait on purpose, so this refuses nothing.
function nameUnserved(text) {
  const { parts, stages } = readPlan(text);
  const unserved = stages.filter((stage) => !parts.some(({ serves }) => serves.includes(stage)));
  if (unserved.length > 0) {
    const listed = unserved.length === 1 ? unserved[0] : `${unserved.slice(0, -1).join(', ')} or ${unserved.at(-1)}`;
    console.log(`plan-check: no part of ${plan} serves ${listed}. Where that is on purpose, nothing is to do (The Plan Page: The User's Journey)`);
  }
}

// The lines of a page that mark a part as not built yet, each with the ids it names. A knowledge page links no ticket
// elsewhere, so every id on such a line stands behind its mark.
function marksOf(page) {
  return proseLines(readFileSync(page, 'utf8')).filter(([, line]) => MARK.test(line)).map(([number, line]) => ({ page, number, ids: idsIn(line) }));
}

// The knowledge pages under the given paths, or all of them. A path that holds none is most likely misspelled.
function pagesUnder(paths) {
  const pages = git(['ls-files', '-co', '--exclude-standard', '--', config.docs]).split('\n').filter((path) => isKnowledgePage(path, config.docs, config.standards) && existsSync(path));
  const isUnder = (path) => (page) => page === path || page.startsWith(`${path}/`);
  const asked = paths.map((path) => path.replace(/^\.\//, '').replace(/\/$/, ''));
  finish('plan-check', asked.filter((path) => !pages.some(isUnder(path))).map((path) => `${path} holds no knowledge page`));
  return asked.length === 0 ? pages : pages.filter((page) => asked.some((path) => isUnder(path)(page)));
}

// What the pages still mark as not built, held against the plan. Whether a ticket belongs there is a judgment, so this
// refuses nothing.
function listNotBuilt(paths) {
  const count = (number, one) => `${number} ${one}${number === 1 ? '' : 's'}`;
  const pages = pagesUnder(paths);
  const marks = pages.flatMap(marksOf);
  if (marks.length === 0) {
    console.log(`plan-check: No mark for a part not built yet on ${count(pages.length, 'page')}`);
    return;
  }
  const planned = idsIn(textOf(plan) ?? '');
  const ids = [...new Set(marks.flatMap((mark) => mark.ids))].filter((id) => !planned.includes(id));
  const tickets = new Map(ids.length === 0 ? [] : ticketsWith(`id: *(${ids.join('|')})`, `${config.docs}/development`).map((ticket) => [ticket.id, ticket]));
  const isDone = (id) => tickets.has(id) && (tickets.get(id).done || tickets.get(id).archived);
  const wordsOf = (id) => {
    const ticket = tickets.get(id);
    return ticket ? [id, ticket.priority, readFileSync(ticket.path, 'utf8').match(TITLE)?.[1]].filter(Boolean).join(', ') : id;
  };
  const pagesOf = (id) => [...new Set(marks.filter((mark) => mark.ids.includes(id)).map(({ page }) => page))].join(', ');
  const open = ids.filter((id) => !isDone(id)).sort((one, other) => rank(tickets.get(one) ?? {}) - rank(tickets.get(other) ?? {}));
  const marked = new Set(marks.map(({ page }) => page)).size;
  console.log(`plan-check: ${count(marked, 'page')} with a mark for a part not built yet, and ${count(ids.length, 'ticket')} behind ${marked === 1 ? 'it' : 'them'} that no line of ${plan} names (The Plan Page: The User's Journey)`);
  for (const line of [
    ...open.map((id) => `${wordsOf(id)}: ${pagesOf(id)}`),
    ...ids.filter(isDone).map((id) => `${id} is done, so its mark goes: ${pagesOf(id)}`),
    ...marks.filter((mark) => mark.ids.length === 0).map(({ page, number }) => `A mark with no ticket: ${page}:${number}`),
  ]) {
    console.log(`- ${line}`);
  }
}

if (notBuiltAt !== -1) {
  listNotBuilt(process.argv.slice(notBuiltAt + 1));
} else if (!isStaged || stagedPaths().some((path) => [plan, CLAUDE, AGENTS].includes(path))) {
  const text = textOf(plan);
  finish('plan-check', text === undefined ? [`The project has no plan at ${plan} ${PAGE}`] : [...entryProblems(), ...(isOnTickets(config) ? pageProblems(text) : [])]);
  if (isOnTickets(config)) {
    nameUnserved(text);
  }
}
