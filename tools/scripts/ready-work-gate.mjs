#!/usr/bin/env node
// The Ready Work Gate: refuses the start of a builder while finished work waits to land, on no ticket with a go, on a
// ticket that is not small, past the number of builders the project runs at once, under a number while a lower one is free or
// ahead of what waits longer, as a Claude Code PreToolUse hook (Ready Work Goes First, Building A Ticket, A Builder Starts On
// A Small Ticket, Agent Roles, What Is Built Next).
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
// A ticket whose page names an agent is held to it as well, since a start is never a builder that goes on.
//
// A message to a builder that has finished is a start too, read as one, apart from the builder's own ticket whose branch
// stands: a builder that ended its turn halfway goes on with it, whatever waits. A message to a builder at work is held for the tickets
// it names whose branch does not exist yet and that no message to it named before, by their size, the plan and their place.
import { existsSync, readFileSync } from 'node:fs';
import { agentAt, isBuilder, newNameIn, numbersGiven, roleOf, wasTold } from './agents.mjs';
import { isEntryPoint, isOnTickets } from './docs-checks.mjs';
import { ticketIds } from './agent-field-reminder.mjs';
import { hookInput } from './as-hook.mjs';
import { Exit } from './exit.mjs';
import { isFlow, landsFirst, namedIn, treeOf } from './flow.mjs';
import { buildersAtWork, isNow, lineOf, list, placesOf, workOf } from './next-work.mjs';
import { PARENT, STARTS_NOT, begunOn, git, isFinished, isSmall, lines, ticketsWith } from './tickets.mjs';

const REFUSED = 2;
const PLAN_PAGE = '(The Plan Page)';
const MESSAGE = 'SendMessage';
const NUMBER = /\bbuilder-(\d+)\b/i;
// A reason why a ticket is uncut, in a size with no quotes around it.
const BARE_REASON = /^(?!(['"]).*\1).*\buncut:/i;

// The matcher a project wires the hook under: the Agent tool, the start of a session of its own, and a message to an agent.
export const MATCHER = 'Agent|Task|SendMessage|mcp__.*(start_session|create_session)';

// The tickets a launch names, and those of each story it names, each once.
function ticketsOf(named, folder) {
  return [...new Map(named.flatMap((id) => ticketsWith(`${PARENT.test(id) ? 'story' : 'id'}: ${id}`, folder)).map((ticket) => [ticket.id, ticket])).values()];
}

// A value the way the front matter takes it: in single quotes, or in double ones where it holds an apostrophe.
const inQuotes = (value) => (value.includes("'") ? `"${value}"` : `'${value}'`);
const nameOf = (number) => `builder-${number}`;
const numberIn = (name) => Number(name.match(NUMBER)?.[1]) || undefined;

function refuse(reason) {
  console.error(reason);
  throw new Exit(REFUSED);
}

// What a call gives a builder: the tickets it names, the number of its name, and, for a message, who it goes to and whether
// that builder has finished. Nothing for a call that starts no builder and gives none any work.
function callOf({ tool_name: tool, tool_input: input = {}, transcript_path: transcript }, folder) {
  if (tool !== MESSAGE) {
    const role = roleOf([input.name, input.title, input.description], input.prompt);
    return isBuilder(role) ? { named: ticketIds(input), number: role.number, brief: input, isStart: true } : undefined;
  }
  const { to, summary, message } = input;
  const agent = agentAt(to, transcript);
  const named = ticketIds({ summary, message });
  if (!isBuilder(agent) || named.length === 0) {
    return undefined;
  }
  const newName = newNameIn(message);
  const isOwn = (ticket) => (agent.id === undefined ? agent.number !== undefined && numberIn(ticket.agent ?? '') === agent.number : wasTold(agent, ticket.id));
  const isAtWork = agent.isAtWork ?? ticketsWith('agent: *builder-[0-9]+.*', folder).some((ticket) => isOwn(ticket) && !isFinished(ticket, folder));
  return { named, number: newName?.number ?? agent.number, brief: { message }, isStart: !isAtWork, isMessage: true, agent, isRenamed: newName !== undefined, isOwn };
}

// What the flow asks of a launch besides: nothing it builds still waits, and the branch says what is built on it.
function refuseOnFlow(given, { named, brief, isStart }) {
  const waits = given.filter(({ waitsOn }) => waitsOn.length > 0);
  if (waits.length > 0) {
    refuse(`${waits.map(({ id, waitsOn }) => `${id} waits on ${waitsOn.join(', ')}`).join('\n')}\nBuild what it waits on first: the work starts at the bottom (The Flow).`);
  }
  const words = Object.values(brief).filter((value) => typeof value === 'string').join('\n');
  if (isStart && !named.some((id) => new RegExp(`\\b${id.toLowerCase()}(?!\\d)`).test(words))) {
    refuse(`The brief names no branch, and who is at work is read off the branches. Have the builder start with \`git branch -m ${named[0].toLowerCase()}\` in its worktree (The Flow).`);
  }
}

// Whether work on a ticket has begun on a branch, which is named after the ticket, its story or its ask, or holds a commit
// made for it.
function hasBranch({ id, story, line = [] }, config) {
  const ids = [id, story, ...line].filter(Boolean).join('|');
  const isOf = new RegExp(`(?:^|[^a-z0-9])(?:${ids})(?!\\d)`, 'i');
  return begunOn(config).has(id) || lines(git('for-each-ref', '--format=%(refname:short)', 'refs/heads')).some((name) => isOf.test(name));
}

// What a message to a finished builder starts anew: nothing where the builder only goes on with an open ticket of its own
// whose branch stands, or with the story of one, and else the other work the message names.
function startedAnew(given, { named, agent }, config, folder) {
  const isMine = (ticket) => (numberIn(ticket.agent ?? '') === undefined ? agent.id !== undefined && wasTold(agent, ticket.id) : numberIn(ticket.agent) === agent.number);
  const open = given.filter((ticket) => !isFinished(ticket, folder));
  const begun = open.filter((ticket) => isMine(ticket) && hasBranch(ticket, config));
  const isPartOf = (ticket, id) => ticket.id === id || ticket.story === id || (ticket.line ?? []).includes(id);
  const others = named.filter((id) => !begun.some((ticket) => isPartOf(ticket, id)));
  return { goesOn: begun.length > 0, given: open.filter((ticket) => !begun.includes(ticket) && others.some((id) => isPartOf(ticket, id))) };
}

function refuseLarge(given, folder) {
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
}

// Holds the number of a start's name: no other builder has it, and no lower one is free. Begun work keeps the name of its
// builder, and a woken builder keeps its own while a ticket of its own is open.
function refuseNumber(call, given, others, payload, config) {
  const { number, isMessage, isRenamed, agent } = call;
  if (number === undefined || given.some((ticket) => numberIn(ticket.agent ?? '') === number && (isMessage || hasBranch(ticket, config)))) {
    return;
  }
  const { starting, said } = numbersGiven(payload, agent?.id);
  const holder = others.find(([name]) => numberIn(name) === number);
  const taken = new Set([...others.map(([name]) => numberIn(name)), ...starting]);
  const maybe = new Set([...taken, ...said]);
  let lowest = 1;
  while (maybe.has(lowest)) {
    lowest += 1;
  }
  // On the flow a worktree says that a builder is at work, and not under which name.
  const nameless = others.filter(([name]) => numberIn(name) === undefined).length;
  const lower = Array.from({ length: number - 1 }, (_, index) => index + 1).filter((one) => !maybe.has(one)).length;
  if (!taken.has(number) && lower <= nameless) {
    return;
  }
  const why = holder ? `${nameOf(number)} is at work on ${holder[1].join(', ')}.` : taken.has(number) ? `${nameOf(number)} is the name of another start in this turn.` : `${nameOf(number)} is no name to give while a lower number is free.`;
  const how = isMessage ? `A builder whose work has landed takes a new name for its next ticket, said on the message's first line: "You are ${nameOf(lowest)} now."` : `Start it as ${nameOf(lowest)}.`;
  refuse(`${why} The lowest free name is ${nameOf(lowest)}. ${isRenamed ? `Say "You are ${nameOf(lowest)} now." on the message's first line.` : how} A name is free again once the tickets that name it have landed, so its number says how many are at work (Agent Roles, Numbers).`);
}

function refuseOffPlan(given, { line, plan }, most, folder) {
  const open = given.filter((ticket) => !isFinished(ticket, folder));
  const [stop] = open.map((ticket) => plan.stopOf(ticket)).filter(Boolean);
  if (stop) {
    refuse(
      `${open.filter((ticket) => plan.stopOf(ticket) === stop).map(({ id }) => id).join(', ')} does not start: the plan says "${stop.name}" under ${STARTS_NOT}. ` +
        `Only the director ends that. Words of the director later than the stop go into the ticket, as \`priority: now, <the log entry>\` ${PLAN_PAGE}.`,
    );
  }
  const outside = open.filter((ticket) => !plan.isIn(ticket)).map(({ id }) => id);
  if (outside.length > 0) {
    refuse(
      `${outside.join(', ')} is not in the plan, ${folder}/plan.md. In line there:\n${line.slice(0, most).map(lineOf).join('\n') || 'nothing that is ready'}\n` +
        'Start on that, or make more of the plan ready. Where the director put it first, change the plan in this turn. Where the ' +
        `director asked for it now, in so many words, its ticket says \`priority: now, <the log entry>\` ${PLAN_PAGE}.`,
    );
  }
}

function refuseOutOfTurn(given, line, most) {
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

// What a start alone is held to: no finished work waits to land, a ticket with its go and a free place. Returns the builders
// its name is held against, or nothing for a woken builder that keeps its own.
function refuseStart(call, given, tree, folder, config) {
  const { named, isMessage, isRenamed, agent } = call;
  const found = landsFirst(config);
  if (found.length > 0 && !found.some(({ tickets, stories }) => [...tickets, ...stories].some((id) => named.includes(id)))) {
    refuse(
      `Finished work waits to land, so no builder starts:\n${list(found)}\n` +
        'Land it first, then start the builder. A branch that cannot land soon is set aside with ' +
        '`aside: <reason>` in the front matter of its ticket on the trunk (Ready Work Goes First).',
    );
  }
  if (given.length === 0) {
    refuse(
      `${named.length > 0 ? `No ticket of ${named.join(', ')} is filed with its go` : 'The launch names no ticket'}, so no builder starts. ` +
        'File the work as a ticket, give it the go the director gave, and name it in the brief (Building A Ticket).' +
        (isMessage ? ' A message that only asks a finished builder something names no ticket.' : ''),
    );
  }
  if (tree) {
    refuseOnFlow(given, call);
  }
  refuseLarge(given, folder);
  const most = placesOf(config);
  const isGiven = ([, tickets]) => tickets.some((id) => given.some((ticket) => ticket.id === id));
  const isOwn = ([name]) => isMessage && !isRenamed && agent.number !== undefined && numberIn(name) === agent.number;
  const atWork = [...buildersAtWork(folder, config)];
  const others = atWork.filter((builder) => !isGiven(builder) && !isOwn(builder));
  if (others.length >= most) {
    refuse(
      `${others.length} builders are at work, and the project runs ${most} at once:\n${others.map(([name, tickets]) => `- ${name}: ${tickets.join(', ')}`).join('\n')}\n` +
        `Help one of them finish and land. ${tree ? 'The worktree of a builder that is gone is removed, and its branch stays.' : 'A builder that is gone is taken out of the `agent` field of its tickets, which then wait for a builder again.'} ` +
        'Only the director raises `builders` in coentrify.json (Agent Roles, How Many).',
    );
  }
  return atWork.some(isOwn) ? undefined : others;
}

function hook(config) {
  const payload = JSON.parse(hookInput() || '{}');
  const folder = `${config.folders?.docs ?? 'docs'}/development`;
  const call = callOf(payload, folder);
  if (call === undefined) {
    return;
  }
  const { named, isStart, isMessage, isOwn } = call;
  // A message on what has landed gives no work.
  const filed = isMessage ? ticketsOf(named, folder) : [];
  if (filed.length > 0 && filed.every((ticket) => isFinished(ticket, folder))) {
    return;
  }
  const tree = isFlow(config) ? treeOf(folder) : undefined;
  let given = (tree ? namedIn(tree, named) : ticketsOf(named, folder)).filter(({ go }) => go);
  let others;
  if (isStart) {
    const anew = isMessage ? startedAnew(given, call, config, folder) : { goesOn: false };
    if (anew.goesOn) {
      if (anew.given.length === 0) {
        return;
      }
      given = anew.given;
    }
    others = refuseStart(call, given, tree, folder, config);
  } else {
    given = given.filter((ticket) => !isFinished(ticket, folder) && !isOwn(ticket) && !hasBranch(ticket, config));
    if (given.length === 0) {
      return;
    }
    refuseLarge(given, folder);
  }
  const work = workOf(folder, config);
  refuseOffPlan(given, work, placesOf(config), folder);
  refuseOutOfTurn(given, work.line, placesOf(config));
  // The name comes last, so nobody gives a start a new name and hears of the plan after that.
  if (others !== undefined) {
    refuseNumber(call, given, others, payload, config);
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
