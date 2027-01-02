// What the scripts of the tickets workflow read off a ticket, in the working tree or in a commit.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { PARENT_PREFIXES, TICKET_PREFIXES, readObjects } from './docs-checks.mjs';

const FRONT = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const PREFIXES = [...TICKET_PREFIXES, ...PARENT_PREFIXES].join('|');
const ID = new RegExp(`^(?:${PREFIXES})-\\d+$`);
const ANY_ID = new RegExp(`\\b(?:${PREFIXES})-\\d+\\b`, 'g');
const SPAN = new RegExp(`(?:\\[(${PREFIXES})-(\\d+)\\]\\([^)]*\\)|\\b(${PREFIXES})-(\\d+)\\b)[ \\t]+to[ \\t]+(?:\\[(${PREFIXES})-(\\d+)\\]\\([^)]*\\)|\\b(${PREFIXES})-(\\d+)\\b)`, 'g');
const HELD = /^## (?:Question|To Refine)[ \t]*$/m;
export const PARENT = new RegExp(`^(?:${PARENT_PREFIXES.join('|')})-`);
const PARENT_ID = `id: *(${PARENT_PREFIXES.join('|')})-[0-9]+`;
const EMPTY = /^[\s`-]*$/;
const LOG_DAY = /\b\d{4}-\d{2}-\d{2}(?=#\d{4}\b)/g;
const LOG_ENTRY = /\b\d{4}-\d{2}-\d{2}#\d{4}\b/;
const BEFORE_THE_TURN = /#0([0-3])/;
export const GOES_NOW = 'What Goes Now';
export const STARTS_NOT = 'What Does Not Start';
const REST = /^the rest of the line\b/i;
const JOURNEY = /^The user['’]s journey:[ \t]*(.+?)\.?[ \t]*$/m;
const SERVES = ', for ';
const APART = /\bapart from\b/i;
const TYPE = new RegExp(`\`(${TICKET_PREFIXES.join('|')})\``, 'g');
const HEADINGS = /^#+ .*$/gm;
const SMALL = /^['"]?small\b/i;
const PATIENCE = 3000;
const FOLDER = '40000 ';
const TRUNK = 'main';
const CONFIG = 'coentrify.json';
const HEADS = 'refs/heads/';
const SCOPE = /^\w+\(([A-Z]+-\d+)\)/;
const ONLY_FILED = /^docs\((?:FEAT|BUG|DEBT|HEAL)-\d+\)/;
const UNCUT = /\buncut:.*[\p{L}\p{N}]/iu;

// What git prints, or nothing where it finds nothing or knows no such name.
export function git(...args) {
  const result = spawnSync('git', ['-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return result.status === 0 ? result.stdout : '';
}
export const lines = (text) => text.split('\n').filter(Boolean);

// A log entry as a text that sorts by time. The log's day turns at 04:00 (The DEV Day), so an hour before that is later than
// every other hour under its date.
export const momentOf = (entry = '') => entry.replace(BEFORE_THE_TURN, (_, hour) => `#${24 + Number(hour)}`);

// The ids of tickets, stories and epics a text names, each once. Two ids of one prefix joined by "to", linked or bare,
// name the whole span from the first to the last. Two prefixes, or an end below its start, stay as the two ends alone.
const expanded = (text) => text.replace(SPAN, (whole, linkA, numA, bareA, bareNumA, linkB, numB, bareB, bareNumB) => {
  const [prefix, start, other, end] = [linkA ?? bareA, Number(numA ?? bareNumA), linkB ?? bareB, Number(numB ?? bareNumB)];
  if (prefix !== other || end < start) {
    return whole;
  }
  return Array.from({ length: end - start + 1 }, (_, step) => `${prefix}-${start + step}`).join(' ');
});
export const idsIn = (text) => [...new Set(expanded(text).match(ANY_ID) ?? [])];

// What the Depends On of a page names.
export const dependsOn = (text) => idsIn(text.split(/^## Depends On[ \t]*$/m)[1]?.split(/^## /m)[0] ?? '');

// The days on which the director asked for it, read off the log entries under Source.
const daysOf = (text) => new Set(text.split(/^## Source[ \t]*$/m)[1]?.split(/^## /m)[0].match(LOG_DAY)).size;

export function ticketOf(text) {
  const front = text.match(FRONT)?.[1] ?? '';
  const field = (name) => front.match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'm'))?.[1].trim() || undefined;
  const id = field('id');
  const done = text.split(/^## Done[ \t]*$/m)[1]?.split(/^## /m)[0] ?? '';
  const proof = done.split(/^### Proof[ \t]*$/m)[1]?.split(/^### /m)[0] ?? '';
  return id !== undefined && ID.test(id) && !PARENT.test(id)
    ? { id, parent: field('parent') ?? field('story'), story: field('story') ?? field('parent'), epic: field('epic'), asks: field('asks')?.split(/[\s,]/)[0], answer: field('answer'), size: field('size'), go: field('go') !== undefined, aside: field('aside') !== undefined, agent: field('agent')?.split(/\s/)[0], priority: field('priority'), rework: field('rework'), coentrify: field('coentrify')?.replace(/['"]/g, ''), read: field('read'), from: field('from'), askedOn: daysOf(text),
        since: momentOf(field('go')), isHeld: HELD.test(text), dependsOn: dependsOn(text), done: !EMPTY.test(proof), isWritten: !EMPTY.test(done.replace(HEADINGS, '')) }
    : undefined;
}

// Whether the trunk holds a ticket with its Done part written. The part is written when the ticket lands, so the ticket is
// done there, one from before the Proof included.
const landed = new Map();
function hasLanded({ id }, folder) {
  if (!landed.has(folder)) {
    const trunk = (existsSync(CONFIG) ? JSON.parse(readFileSync(CONFIG, 'utf8')) : {}).trunk ?? TRUNK;
    const tickets = ticketsOfBranches(folder).get(`${HEADS}${trunk}`) ?? [];
    landed.set(folder, new Set(tickets.filter(({ isWritten }) => isWritten).map((ticket) => ticket.id)));
  }
  return landed.get(folder).has(id);
}

// The tickets of the working tree whose front matter holds a line.
export function ticketsWith(line, folder) {
  const found = lines(git('grep', '-l', '-E', '--untracked', `^${line}[[:space:]]*$`, '--', folder));
  return found.flatMap((path) => {
    const ticket = ticketOf(existsSync(path) ? readFileSync(path, 'utf8') : '');
    const archived = path.startsWith(`${folder}/archive/`);
    return ticket ? [{ ...ticket, path, archived, done: ticket.done || (!archived && ticket.isWritten && hasLanded(ticket, folder)) }] : [];
  });
}

// Each story's and epic's page, by its id, with what it waits on and the epic it belongs to.
export function parentsOf(folder) {
  const pages = lines(git('grep', '-l', '-E', '--untracked', `^${PARENT_ID}[[:space:]]*$`, '--', folder)).filter((path) => existsSync(path));
  return new Map(pages.map((path) => {
    const text = readFileSync(path, 'utf8');
    return [text.match(/^id:[ \t]*(\S+)/m)[1], { waits: dependsOn(text), epic: text.match(/^epic:[ \t]*(\S+)/m)?.[1] }];
  }));
}

// What each story's page waits on, by the story's id.
export const waitsOf = (folder) => new Map([...parentsOf(folder)].map(([id, { waits }]) => [id, waits]));

// The plan, plan.md in the development docs. Its parts are the numbered lines under What Goes Now, each with its name and
// the ids it names, or the rest of the line, and the stages of the user's journey it serves. A part list counts once the section names the log entry it came from. Its
// stops are the items under What Does Not Start, each with the ids and the types it holds, those it leaves out after
// "apart from", and the log entry it came from.
export function planOf(folder) {
  const file = `${folder}/plan.md`;
  return readPlan(existsSync(file) ? readFileSync(file, 'utf8') : '');
}
export function readPlan(text) {
  const section = (heading) => text.split(new RegExp(`^## ${heading}[ \\t]*$`, 'm'))[1]?.split(/^## /m)[0] ?? '';
  const nameOf = (line) => line.split(':')[0].trim();
  const now = section(GOES_NOW);
  const stages = now.match(JOURNEY)?.[1].split(/,\s*(?:and\s+)?/) ?? [];
  // A part names the stages it serves behind its own name: Paying works, for paying.
  const partOf = (line) => {
    const full = nameOf(line);
    const at = full.lastIndexOf(SERVES);
    const tail = at === -1 ? '' : full.slice(at + SERVES.length).toLowerCase();
    const named = [tail, ...tail.split(/,\s*|\s+and\s+/)];
    const serves = stages.filter((stage) => named.includes(stage.toLowerCase()));
    return { name: serves.length > 0 ? full.slice(0, at) : full, serves, ids: idsIn(line), isRest: REST.test(line) };
  };
  const parts = [...now.matchAll(/^\d+\.[ \t]+(.+)$/gm)].map(([, line]) => partOf(line));
  const stops = [...section(STARTS_NOT).matchAll(/^- (.+)$/gm)].map(([, line]) => {
    const [held, apart = ''] = line.split(APART);
    return { name: nameOf(line), ids: idsIn(held), types: [...held.matchAll(TYPE)].map((match) => match[1]), apart: idsIn(apart), entry: line.match(LOG_ENTRY)?.[0] };
  });
  return { parts, stops, stages, isNamed: LOG_ENTRY.test(now) };
}

// The folders and the pages a tree of git holds itself. Each entry is a mode, a space, a name, a zero byte and the id.
function entriesOf(tree, idLength) {
  const entries = { folders: [], pages: [] };
  for (let start = 0; start < tree.length; ) {
    const end = tree.indexOf(0, start);
    const entry = tree.toString('utf8', start, end);
    start = end + 1 + idLength;
    const id = tree.toString('hex', end + 1, start);
    if (entry.startsWith(FOLDER)) {
      entries.folders.push(id);
    } else if (entry.endsWith('.md')) {
      entries.pages.push(id);
    }
  }
  return entries;
}

// The tickets of each local branch. Branches share most of their pages, so each version of a page is read once.
const branches = new Map();
export function ticketsOfBranches(folder) {
  if (!branches.has(folder)) {
    branches.set(folder, readBranches(folder));
  }
  return branches.get(folder);
}
function readBranches(folder) {
  const refs = lines(git('for-each-ref', '--format=%(refname)', 'refs/heads'));
  const start = Date.now();
  let isSaid = false;
  const onRead = () => {
    if (!isSaid && Date.now() - start > PATIENCE) {
      isSaid = true;
      console.error(`Still reading the tickets of ${refs.length} ${refs.length === 1 ? 'branch' : 'branches'} ...`);
    }
  };
  const found = spawnSync('git', ['cat-file', '--batch-check'], { input: refs.map((ref) => `${ref}:${folder}\n`).join(''), encoding: 'utf8', maxBuffer: Infinity }).stdout;
  const roots = lines(found).map((line) => line.match(/^([0-9a-f]+) tree /)?.[1]);
  const trees = new Map();
  for (let next = [...new Set(roots.filter(Boolean))]; next.length > 0; ) {
    for (const [id, tree] of readObjects(next, onRead)) {
      trees.set(id, entriesOf(tree, id.length / 2));
    }
    next = [...new Set([...trees.values()].flatMap(({ folders }) => folders))].filter((id) => !trees.has(id));
  }
  const tickets = new Map();
  for (const [id, page] of readObjects([...new Set([...trees.values()].flatMap(({ pages }) => pages))], onRead)) {
    const ticket = ticketOf(page.toString('utf8'));
    if (ticket) {
      tickets.set(id, ticket);
    }
  }
  const inTree = (id) => {
    const { folders, pages } = trees.get(id) ?? { folders: [], pages: [] };
    return [...pages.map((page) => tickets.get(page)).filter(Boolean), ...folders.flatMap(inTree)];
  };
  return new Map(refs.map((ref, index) => [ref, roots[index] ? inTree(roots[index]) : []]));
}

// Whether a ticket is over: archived, landed, or with a Proof in the working tree or on any branch. An archived one may be
// older than the Proof.
const finished = new Map();
export function isFinished({ id, done, archived }, folder) {
  if (archived) {
    return true;
  }
  if (!done && !finished.has(folder)) {
    finished.set(folder, new Set([...ticketsOfBranches(folder).values()].flatMap((tickets) => tickets.filter((ticket) => ticket.done).map((ticket) => ticket.id))));
  }
  return done || finished.get(folder).has(id);
}

// Whether a ticket is small, or its size says why it cannot be cut.
export const isSmall = ({ size = '' }) => SMALL.test(size) || UNCUT.test(size);

// The branches whose own commits are made for a ticket, by the ticket's id. A commit names its ticket in its scope. One
// whose subject the trunk holds too has landed under another hash, and a docs commit on a ticket whose work is the
// product only files its page.
let begun;
export function begunOn(config) {
  if (begun === undefined) {
    begun = new Map();
    const passed = [config.trunk ?? TRUNK, ...(config.promoted ?? [])];
    const landed = new Set(lines(git('log', '--format=%s', `${HEADS}${passed[0]}`)));
    for (const line of lines(git('log', '--format=%S %s', '--branches', '--not', `${HEADS}${passed[0]}`))) {
      const [ref, ...words] = line.split(' ');
      const subject = words.join(' ');
      const id = landed.has(subject) || ONLY_FILED.test(subject) ? undefined : subject.match(SCOPE)?.[1];
      const name = ref.replace(HEADS, '');
      if (id !== undefined && !passed.includes(name) && !begun.get(id)?.includes(name)) {
        begun.set(id, [...(begun.get(id) ?? []), name]);
      }
    }
  }
  return begun;
}

// The branches that wait to land, each with its finished tickets and their stories. A project on the flow hands in what
// says that a branch is still at work, given its name and its finished tickets.
export function waiting(config, stillAtWork) {
  const trunk = `refs/heads/${config.trunk ?? TRUNK}`;
  const folder = `${config.folders?.docs ?? 'docs'}/development`;
  if (git('rev-parse', '--verify', '--quiet', trunk) === '') {
    return [];
  }
  const passed = [trunk, ...(config.promoted ?? []).map((name) => `refs/heads/${name}`)];
  const branches = ticketsOfBranches(folder);
  const known = new Map();
  for (const ticket of branches.get(trunk)) {
    known.set(ticket.id, [...(known.get(ticket.id) ?? []), ticket]);
  }
  // Who holds a ticket is read in the working tree, since an agent that is gone is taken out of the field there.
  const holders = new Map(ticketsWith('agent: *[^[:space:]].*', folder).map(({ id, agent }) => [id, agent]));
  const agentsOf = ({ id }) => [holders.get(id)].filter(Boolean);
  const settled = new Map();
  const isOpen = ({ id }) => {
    if (!settled.has(id)) {
      const onTrunk = known.get(id) ?? [];
      settled.set(id, onTrunk.some(({ aside, done }) => aside || done) || ticketsWith(`id: ${id}`, folder).some(({ aside }) => aside));
    }
    return !settled.get(id);
  };
  return lines(git('for-each-ref', '--format=%(refname)', `--no-merged=${trunk}`, 'refs/heads'))
    // Only a branch with a finished ticket the trunk lacks is compared with the trunk, since each comparison is a call to git.
    .filter((ref) => !passed.includes(ref) && branches.get(ref).some((ticket) => ticket.done && !ticket.aside && isOpen(ticket)))
    .flatMap((ref) => {
      const name = ref.replace(HEADS, '');
      const changed = lines(git('diff', '--name-only', '--diff-filter=d', `${trunk}...${ref}`, '--', folder))
        .filter((path) => path.endsWith('.md'))
        .map((path) => ticketOf(git('show', `${ref}:${path}`)))
        .filter(Boolean);
      const tickets = changed.filter((ticket) => ticket.done && !ticket.aside && isOpen(ticket));
      const stories = [...new Set(tickets.map(({ story }) => story).filter(Boolean))];
      const agents = tickets.flatMap(agentsOf);
      // Somebody is at work on the branch: a ticket of the story left to build is held by the agent of a finished one, or has begun here.
      const isAtWork = stillAtWork ? stillAtWork(name, tickets) : branches.get(ref).some((ticket) => stories.includes(ticket.story) && ticket.go && !ticket.done && agentsOf(ticket).some((agent) => agents.includes(agent) || changed.some(({ id }) => id === ticket.id) || begunOn(config).get(ticket.id)?.includes(name)));
      return tickets.length > 0 && !isAtWork ? [{ branch: name, tickets: tickets.map(({ id }) => id), stories }] : [];
    });
}
