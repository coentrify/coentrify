#!/usr/bin/env node
// The Ready Work Gate: refuses the start of a builder while finished work waits to land, on no ticket with a go, on a
// ticket that is not small, past the number of builders the project runs at once or ahead of what waits longer, as a Claude Code PreToolUse
// hook (Ready Work Goes First, Building A Ticket, A Builder Starts On A Small Ticket, Agent Roles, What Is Built Next).
//
// usage: ready-work-gate.mjs        lists the branches that wait to land
//        ready-work-gate.mjs hook   the hook, with its JSON on standard input
//
// It reads workflow, trunk, promoted and folders.docs in coentrify.json, and stays silent unless the project is
// on the tickets workflow or the flow. A branch waits once a ticket on it has a Done part with a Proof that the trunk lacks,
// and nobody builds another ticket of its story on it. A ticket's aside field, with a reason, sets its
// branch aside. A launch passes that starts no builder, or whose input names the work that waits.
//
// It then reads the size of each ticket the launch names, and of each ticket of a story it names, that has its go
// and no Proof on any branch. A size other than small refuses, and so does none, unless the size says why the ticket
// cannot be cut, in quotes, since the wiki's YAML refuses a second colon without them: "size: 'large, uncut: <reason>'".
//
// A builder is at work while the agent field of a ticket with a go that has neither landed nor a Proof names it. A launch is refused once
// as many are at work as builders in coentrify.json says, 3 by default, not counting one whose ticket it takes over.
// On the flow the go comes from the ask above a ticket, a builder at work is a worktree on a branch named after its
// ticket, so the brief names that branch, and a ticket that still waits on another one is refused.
// A launch is refused as well where its work stands further back in line than that number (What Is Built Next), and where
// the plan, read from disk at each launch, leaves its work out or names it under What Does Not Start (The Plan Page).
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint, isOnTickets } from './docs-checks.mjs';
import { ticketIds } from './agent-field-reminder.mjs';
import { Exit } from './exit.mjs';
import { isFlow, landsFirst, namedIn, treeOf } from './flow.mjs';
import { buildersAtWork, isNow, lineOf, list, placesOf, workOf } from './next-work.mjs';
import { PARENT, STARTS_NOT, isFinished, isSmall, ticketsWith } from './tickets.mjs';

const REFUSED = 2;
const PLAN_PAGE = '(The Plan Page)';
const ROLE = /\b(builder|tester|designer|scout|healer|docs-agent|reviewer|conductor)(?:-\d+)?\b/i;
const NUMBERED_ROLE = /\b(builder|tester|designer|scout|healer|docs-agent|reviewer|conductor)-\d+\b/i;
// A reason why a ticket is uncut, in a size with no quotes around it.
const BARE_REASON = /^(?!(['"]).*\1).*\buncut:/i;

// The matcher a project wires the hook under: the Agent tool, and the start of a session of its own.
export const MATCHER = 'Agent|Task|mcp__.*(start_session|create_session)';

// The tickets a launch names, and those of each story it names, each once.
function ticketsOf(named, folder) {
  return [...new Map(named.flatMap((id) => ticketsWith(`${PARENT.test(id) ? 'story' : 'id'}: ${id}`, folder)).map((ticket) => [ticket.id, ticket])).values()];
}

// Whether a launch starts a builder: the first role its name, its title or its description names, or the first
// role with a number in its brief's first line where those name none.
export function startsBuilder({ name, title, description, prompt }) {
  const roles = [name, title, description].map((text) => String(text ?? '').match(ROLE)?.[1]);
  const brief = String(prompt ?? '').trimStart().split('\n')[0].match(NUMBERED_ROLE)?.[1];
  return [...roles, brief].find(Boolean)?.toLowerCase() === 'builder';
}

// A value the way the front matter takes it: in single quotes, or in double ones where it holds an apostrophe.
const inQuotes = (value) => (value.includes("'") ? `"${value}"` : `'${value}'`);

function refuse(reason) {
  console.error(reason);
  throw new Exit(REFUSED);
}

// What the flow asks of a launch besides: nothing it builds still waits, and the branch says what is built on it.
function refuseOnFlow(given, named, input) {
  const waits = given.filter(({ waitsOn }) => waitsOn.length > 0);
  if (waits.length > 0) {
    refuse(`${waits.map(({ id, waitsOn }) => `${id} waits on ${waitsOn.join(', ')}`).join('\n')}\nBuild what it waits on first: the work starts at the bottom (The Flow).`);
  }
  const brief = Object.values(input).filter((value) => typeof value === 'string').join('\n');
  if (!named.some((id) => new RegExp(`\\b${id.toLowerCase()}(?!\\d)`).test(brief))) {
    refuse(`The brief names no branch, and who is at work is read off the branches. Have the builder start with \`git branch -m ${named[0].toLowerCase()}\` in its worktree (The Flow).`);
  }
}

function hook(config) {
  const input = JSON.parse(readFileSync(0, 'utf8') || '{}').tool_input ?? {};
  if (!startsBuilder(input)) {
    return;
  }
  const folder = `${config.folders?.docs ?? 'docs'}/development`;
  const named = ticketIds(input);
  const found = landsFirst(config);
  if (found.length > 0 && !found.some(({ tickets, stories }) => [...tickets, ...stories].some((id) => named.includes(id)))) {
    refuse(
      `Finished work waits to land, so no builder starts:\n${list(found)}\n` +
        'Land it first, then start the builder. A branch that cannot land soon is set aside with ' +
        '`aside: <reason>` in the front matter of its ticket on the trunk (Ready Work Goes First).',
    );
  }
  const tree = isFlow(config) ? treeOf(folder) : undefined;
  const given = (tree ? namedIn(tree, named) : ticketsOf(named, folder)).filter(({ go }) => go);
  if (given.length === 0) {
    refuse(
      `${named.length > 0 ? `No ticket of ${named.join(', ')} is filed with its go` : 'The launch names no ticket'}, so no builder starts. ` +
        'File the work as a ticket, give it the go the director gave, and name it in the brief (Building A Ticket).',
    );
  }
  if (tree) {
    refuseOnFlow(given, named, input);
  }
  const large = given.filter((ticket) => !(ticket.isSmall ?? isSmall(ticket)) && !isFinished(ticket, folder));
  if (large.length > 0) {
    refuse(
      `A builder starts on a small ticket alone:\n${large.map(({ id, size }) => `- ${id}: ${size ?? 'no size'}`).join('\n')}\n` +
        'Give it a size, and cut one that is not small into small ones first. One that cannot be cut says why in its ' +
        'front matter, in quotes: `size: \'large, uncut: <reason>\'` (A Builder Starts On A Small Ticket).',
    );
  }
  const bare = given.filter((ticket) => BARE_REASON.test(ticket.size ?? '') && !isFinished(ticket, folder));
  if (bare.length > 0) {
    refuse(
      `A size that says why stands in quotes, since its second colon stops the wiki's build without them. Write:\n${bare.map(({ id, size }) => `- ${id}: size: ${inQuotes(size)}`).join('\n')}\n` +
        '(A Builder Starts On A Small Ticket)',
    );
  }
  const most = placesOf(config);
  const others = [...buildersAtWork(folder, config)].filter(([, tickets]) => !tickets.some((id) => given.some((ticket) => ticket.id === id)));
  if (others.length >= most) {
    refuse(
      `${others.length} builders are at work, and the project runs ${most} at once:\n${others.map(([name, tickets]) => `- ${name}: ${tickets.join(', ')}`).join('\n')}\n` +
        `Help one of them finish and land. ${tree ? 'The worktree of a builder that is gone is removed, and its branch stays.' : 'A builder that is gone is taken out of the `agent` field of its tickets, which then wait for a builder again.'} ` +
        'Only the director raises `builders` in coentrify.json (Agent Roles, How Many).',
    );
  }
  const { line, says } = workOf(folder, config);
  const stop = says.stopped.find(({ tickets }) => tickets.some((id) => given.some((ticket) => ticket.id === id)));
  if (stop) {
    refuse(
      `${given.map(({ id }) => id).filter((id) => stop.tickets.includes(id)).join(', ')} does not start: the plan says "${stop.name}" under ${STARTS_NOT}. ` +
        `Only the director ends that. Words of the director later than the stop go into the ticket, as \`priority: now, <the log entry>\` ${PLAN_PAGE}.`,
    );
  }
  const outside = given.map(({ id }) => id).filter((id) => says.outside.includes(id));
  if (outside.length > 0) {
    refuse(
      `${outside.join(', ')} is not in the plan, ${folder}/plan.md. In line there:\n${line.slice(0, most).map(lineOf).join('\n') || 'nothing that is ready'}\n` +
        'Start on that, or make more of the plan ready. Where the director put it first, change the plan in this turn. Where the ' +
        `director asked for it now, in so many words, its ticket says \`priority: now, <the log entry>\` ${PLAN_PAGE}.`,
    );
  }
  const place = line.findIndex(({ tickets }) => tickets.some(({ id }) => given.some((ticket) => ticket.id === id)));
  const ahead = place > 0 && !isNow(line[place]) && line[place].part === undefined ? line.filter(({ part }) => part !== undefined) : [];
  if (ahead.length > 0) {
    refuse(
      `${line[place].name} stands in the rest of the line, and work of the plan's parts waits for a builder:\n${ahead.slice(0, most).map(lineOf).join('\n')}\n` +
        'Start on that. Where its builder has started, write the `agent` field of its ticket first. Where it cannot be built ' +
        `now, its ticket says why, as \`aside: <reason>\` ${PLAN_PAGE}.`,
    );
  }
  if (place >= most) {
    refuse(
      `${line[place].name} stands at place ${place + 1} in line, and a builder starts on one of the first ${most}:\n${line.slice(0, most).map(lineOf).join('\n')}\n` +
        'The newest ask waits its turn like any other. Where the director asked for it now, in so many words, its ticket says ' +
        '`priority: now, <the log entry>` (What Is Built Next).',
    );
  }
}

if (isEntryPoint(import.meta.url)) {
  const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
  if (process.argv[2] === 'hook') {
    if (isOnTickets(config)) {
      hook(config);
    }
  } else {
    const found = landsFirst(config);
    console.log(found.length > 0 ? `Waits to land:\n${list(found)}` : 'Nothing waits to land.');
  }
}
