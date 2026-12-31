#!/usr/bin/env node
// The Plan Check: holds the plan where every session reads it, in a shape a script can read (The Plan Page).
//
// usage: plan-check.mjs            reads the working tree
//        plan-check.mjs --staged   a step of the pre-commit hook: reads what is staged, and ends at once where the
//                                  commit touches neither the plan nor the entry point
//
// Run from the root of the project. The plan is plan.md in the development docs. The check fails when no entry point
// imports it, CLAUDE.md or an AGENTS.md that one imports. An AGENTS.md alone, whose app may import nothing, names it by its
// path instead. On the tickets workflow and the flow it also fails for a plan past 50 lines, for one without What Goes Now
// or What Does Not Start, for parts whose section names no log entry of the director's, and for a stop that names none.
// Where the plan names the stages of the user's journey, a plan that passes says which stage no part serves.
import { existsSync, readFileSync } from 'node:fs';
import { finish, git, isOnTickets, project, stagedPaths, stagedText } from './docs-checks.mjs';
import { GOES_NOW, STARTS_NOT, readPlan } from './tickets.mjs';

const MOST = 50;
const CLAUDE = 'CLAUDE.md';
const AGENTS = 'AGENTS.md';
const PAGE = '(The Plan Page)';
const FENCE = /^```[\s\S]*?^```[ \t]*$/gm;

const isStaged = process.argv.includes('--staged');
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

if (!isStaged || stagedPaths().some((path) => [plan, CLAUDE, AGENTS].includes(path))) {
  const text = textOf(plan);
  finish('plan-check', text === undefined ? [`The project has no plan at ${plan} ${PAGE}`] : [...entryProblems(), ...(isOnTickets(config) ? pageProblems(text) : [])]);
  if (isOnTickets(config)) {
    nameUnserved(text);
  }
}
