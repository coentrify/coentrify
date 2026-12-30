// The Flow: what a project on it reads off its tickets. An ask is a ticket, its parts are tickets under it by their
// parent field, and a ticket is ready once everything under it and all it waits on is closed. The go and the priority
// of an ask reach every ticket under it. Who is at work is read off the worktrees, each on a branch named after its
// ticket, so nothing about a ticket's state is ever written down.
import { TICKET_PREFIXES } from './docs-checks.mjs';
import { git, isFinished, isSmall, ticketsWith, waiting, waitsOf } from './tickets.mjs';

export const FLOW = 'flow';
export const isFlow = ({ workflow }) => workflow === FLOW;
// What the director is asked for. The first two hold what rests on the ticket until the answer.
export const HOLDING = ['pick', 'record'];
export const ASKS = [...HOLDING, 'look', 'listen', 'read', 'play'];
const BRANCH_ID = new RegExp(`(?:^|/)((?:${TICKET_PREFIXES.join('|')})-\\d+)(?![\\d])`, 'i');

// The ticket a branch is named after.
export const idOfBranch = (name) => name.match(BRANCH_ID)?.[1].toUpperCase();

// The branches at work beside the main checkout, which git lists first.
function branchesAtWork() {
  return git('worktree', 'list', '--porcelain').split('\n\n').filter(Boolean).slice(1)
    .map((entry) => entry.match(/^branch refs\/heads\/(.+)$/m)?.[1]).filter(Boolean);
}

const isOver = ({ archived, done, asks, answer }) => archived || (done && !(HOLDING.includes(asks) && answer === undefined));

// Every ticket by its id, with what holds it, what it sets free and what reaches it from above.
export function treeOf(folder) {
  const all = new Map(ticketsWith('id: *[A-Z]+-[0-9]+', folder).map((ticket) => [ticket.id, ticket]));
  const parts = Map.groupBy([...all.values()].filter(({ parent }) => parent), ({ parent }) => parent);
  const above = (ticket) => {
    const found = [ticket];
    for (let up = all.get(ticket.parent); up && !found.includes(up); up = all.get(up.parent)) {
      found.push(up);
    }
    return found;
  };
  const isOpenId = (id) => (all.has(id) ? !isOver(all.get(id)) : (parts.get(id) ?? []).some((part) => part.go && !part.rework && !isOver(part)));
  // A story of the tickets workflow is no ticket, and what its page waits on holds its tickets until the last has landed.
  const stories = waitsOf(folder);
  const tickets = [...all.values()].map((ticket) => {
    const line = above(ticket);
    const partsOpen = (parts.get(ticket.id) ?? []).filter((part) => !isOver(part)).map(({ id }) => id);
    const given = line.find(({ go }) => go);
    return {
      ...ticket, line: line.map(({ id }) => id), go: given !== undefined, since: given?.since ?? '',
      priority: line.find(({ priority }) => priority)?.priority, isOver: isOver(ticket), hasParts: parts.has(ticket.id),
      waitsOn: [...new Set([...partsOpen, ...[...ticket.dependsOn, ...(stories.get(ticket.parent) ?? [])].filter(isOpenId)])],
    };
  });
  const tree = new Map(tickets.map((ticket) => [ticket.id, ticket]));
  const waiters = new Map();
  for (const { id, waitsOn, isOver: over } of tickets) {
    waitsOn.filter(() => !over).forEach((name) => waiters.set(name, [...(waiters.get(name) ?? []), id]));
  }
  for (const ticket of tickets) {
    const seen = new Set();
    for (const next = [...(waiters.get(ticket.id) ?? [])]; next.length > 0; ) {
      const id = next.pop();
      if (id !== ticket.id && !seen.has(id)) {
        seen.add(id);
        next.push(...(waiters.get(id) ?? []));
      }
    }
    ticket.setsFree = [...seen];
    // An ask is cut by its parts: once they stand, what is left of it is small.
    ticket.isSmall = isSmall(ticket) || ticket.hasParts;
  }
  return tree;
}

// The builders at work: each worktree's branch, or the agent a ticket names, with the tickets left to build there. A
// branch named after an ask holds every ticket under it, as a run does.
export function atWorkOf(tree, folder) {
  const builders = new Map();
  const open = [...tree.values()].filter((ticket) => ticket.go && !ticket.isOver && !ticket.done && !ticket.aside);
  const left = (tickets) => tickets.filter((ticket) => !isFinished(ticket, folder)).map(({ id }) => id);
  for (const branch of branchesAtWork()) {
    const id = idOfBranch(branch);
    const tickets = left(open.filter(({ line }) => line.includes(id)));
    if (tickets.length > 0) {
      builders.set(branch, tickets);
    }
  }
  const held = new Set([...builders.values()].flat());
  for (const [agent, tickets] of Map.groupBy(open.filter(({ id, agent }) => agent && !held.has(id)), ({ agent }) => agent)) {
    const ids = left(tickets);
    if (ids.length > 0) {
      builders.set(agent, ids);
    }
  }
  return builders;
}

// The branches that wait to land. On the flow a batch lands whole, so a branch with parts left to build is still at
// work, unless one of its finished parts is what the director has to answer or what another ask waits on.
export function landsFirst(config) {
  if (!isFlow(config)) {
    return waiting(config);
  }
  const folder = `${config.folders?.docs ?? 'docs'}/development`;
  let tree;
  let builders;
  return waiting(config, (branch, finished) => {
    tree ??= treeOf(folder);
    builders ??= atWorkOf(tree, folder);
    const [batch, ids] = [idOfBranch(branch), finished.map(({ id }) => id)];
    const isWanted = [...tree.values()].some(({ go, isOver: over, line, waitsOn }) => go && !over && !line.includes(batch) && !tree.get(batch)?.line.includes(line[0]) && waitsOn.some((id) => ids.includes(id)));
    return builders.has(branch) && !isWanted && !finished.some(({ asks, answer }) => HOLDING.includes(asks) && answer === undefined);
  });
}

// The tickets with their go that are open and at nobody: free to build, and held with what they wait on.
export function openWork(tree, folder) {
  const busy = new Set([...atWorkOf(tree, folder).values()].flat());
  const open = [...tree.values()].filter((ticket) => ticket.go && !ticket.isOver && !ticket.done && !ticket.aside && !ticket.isHeld && !busy.has(ticket.id) && !isFinished(ticket, folder));
  return { free: open.filter(({ waitsOn }) => waitsOn.length === 0), held: open.filter(({ waitsOn }) => waitsOn.length > 0) };
}

// The tickets a launch builds: each one it names, and the free ones under an ask it names.
export function namedIn(tree, ids) {
  const reached = [...tree.values()].filter((ticket) => !ticket.isOver && !ticket.done && ticket.line.some((id) => ids.includes(id)));
  const free = reached.filter(({ waitsOn }) => waitsOn.length === 0);
  return free.length > 0 ? free : reached.filter(({ id }) => ids.includes(id));
}
