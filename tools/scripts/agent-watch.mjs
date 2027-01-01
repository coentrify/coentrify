#!/usr/bin/env node
// The Agent Watch: watches the agents at work from outside, and ends, which wakes the conductor, once one of them stands
// still: its log says nothing new and none of its runs plays or waits for its turn.
//
// usage: agent-watch.mjs [--log <log>]... [--queue <words>]... <the session's transcript>
//        agent-watch.mjs --hook, with a Claude Code PostToolUse hook's JSON on standard input
//
// An agent that ends its turn to wait for a run, and never hears of the run's end, looks from outside like one at work. The
// conductor starts the watch in the background with the first brief. It reads the agents of the session anew at each look,
// two minutes apart, and the logs of builders that run as sessions of their own, given by --log. An agent is named once its
// log stood still for 20 minutes at three looks in a row, with no run of its worktree at work. A run is at work while its
// processes use the processor, or while it waits in Room, or in a queue of the project's own, named by --queue. A server and
// a loop that waits use next to nothing and count for none. Each standstill is named once. With nobody at work the watch ends
// with exit code 0, and with somebody named with 1. The hook asks for the watch at a launch while none runs.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve, sep } from 'node:path';
import { agentsOf, calledOf, roleOf } from './agents.mjs';
import { asHook } from './as-hook.mjs';
import { git, isEntryPoint, isOnTickets, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { entriesFromEnd } from './transcript.mjs';

const USAGE = "usage: agent-watch.mjs [--log <log>]... [--queue <words>]... <the session's transcript>, or agent-watch.mjs --hook";
const CACHE = join('node_modules', '.cache', 'coentrify', 'agent-watch');
const TRANSCRIPT = '.jsonl';
const STILL_MS = Number(process.env.COENTRIFY_AGENT_STILL || 20 * 60) * 1000;
const LOOK_MS = Number(process.env.COENTRIFY_AGENT_LOOK || 2 * 60) * 1000;
const LOOKS = 3;
// The share of one processor a folder's programs use between two looks for a run to count as at work.
const AT_WORK = 0.02;
const ROOM = 'room.mjs';
// The agent's own app, which lives for as long as its session does.
const APP = 'claude';
const PROC = '/proc';
const TICKS = 100;
const MISUSED = 2;

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const output = (command, args) => spawnSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, LC_ALL: 'C' } }).stdout ?? '';

// ---- The Processes

// The time a process used the processor, as ps prints it: 0:01.25 on a Mac, 1-02:00:01 on Linux.
export function secondsOf(text) {
  const [, days = '0', clock] = text.match(/^(?:(\d+)-)?(.+)$/);
  return Number(days) * 86_400 + clock.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
}

// The folder each process stands in, by its id, from what lsof prints on a Mac.
export function foldersIn(text) {
  const found = new Map();
  let pid;
  for (const line of text.split('\n')) {
    if (line.startsWith('p')) {
      pid = Number(line.slice(1));
    } else if (line.startsWith('n')) {
      found.set(pid, line.slice(1));
    }
  }
  return found;
}

// Linux holds the folder and the time of a process in files, its ended children's time in hundredths of a second included.
function readProc(pid) {
  try {
    const stat = readFileSync(`${PROC}/${pid}/stat`, 'utf8');
    const ticks = stat.slice(stat.lastIndexOf(')') + 2).split(' ').slice(11, 15).map(Number);
    return { folder: readlinkSync(`${PROC}/${pid}/cwd`), used: ticks.reduce((sum, one) => sum + one, 0) / TICKS };
  } catch {
    // Gone already, or another user's.
    return undefined;
  }
}

// Every process with its folder, its words and the seconds it used the processor.
function processes() {
  const rows = output('ps', ['-axo', 'pid=,time=,args=']).split('\n').map((line) => line.match(/^\s*(\d+)\s+(\S+)\s+(.*)$/)).filter(Boolean);
  const isLinux = existsSync(`${PROC}/self/stat`);
  const folders = isLinux ? undefined : foldersIn(output('lsof', ['-a', '-d', 'cwd', '-Fpn']));
  return rows.flatMap(([, id, time, words]) => {
    const pid = Number(id);
    const { folder, used } = (isLinux ? readProc(pid) : { folder: folders.get(pid), used: secondsOf(time) }) ?? {};
    return folder === undefined ? [] : [{ pid, folder, used, words }];
  });
}

const isWithin = (path, folder) => path === folder || path.startsWith(folder + sep);
const isTheApp = (words) => basename(words.split(' ')[0]) === APP;

// Whether a run of the folder plays or waits for its turn, told from two looks at the processes.
function isAtWork(folder, { now, before, passed, queues }) {
  const own = now.filter((one) => isWithin(one.folder, folder) && !isTheApp(one.words));
  const waits = own.some(({ words }) => words.split(/\s+/).some((word) => basename(word) === ROOM) || queues.some((queue) => words.includes(queue)));
  const used = own.reduce((sum, one) => sum + Math.max(0, one.used - (before.get(one.pid) ?? 0)), 0);
  return waits || used >= (AT_WORK * passed) / 1000;
}

// ---- The Agents

// The worktree an agent works in: the one its log's last entry stands in, or the one the log named last.
function worktreeOf(log, worktrees) {
  for (const entry of entriesFromEnd(log, ...worktrees)) {
    const stands = worktrees.find((path) => isWithin(entry.cwd ?? '', path));
    const text = JSON.stringify(entry.message ?? '');
    const named = worktrees
      .flatMap((path) => [...text.matchAll(new RegExp(`${RegExp.escape?.(path) ?? path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w.-])`, 'g'))].map(({ index }) => ({ path, index })))
      .sort((one, other) => other.index - one.index)[0]?.path;
    if (stands ?? named) {
      return stands ?? named;
    }
  }
  return undefined;
}

// Every linked worktree, the longest path first, so one inside another is met first.
function linkedWorktrees() {
  const [, ...linked] = git(['worktree', 'list', '--porcelain']).split('\n').filter((line) => line.startsWith('worktree ')).map((line) => line.slice('worktree '.length));
  return linked.filter((path) => existsSync(path)).map((path) => realpathSync(path)).sort((one, other) => other.length - one.length);
}

const atWorkNow = (session, logs) => [
  ...agentsOf(session).filter((agent) => agent.isAtWork && existsSync(agent.path)),
  ...logs.filter((path) => existsSync(path)).map((path) => ({ id: basename(path, TRANSCRIPT), path })),
];

// ---- The Note: which watch runs for a session, and the standstills named already

const noteOf = (session) => join(CACHE, `${basename(session, TRANSCRIPT)}.json`);
function readNote(session) {
  try {
    return JSON.parse(readFileSync(noteOf(session), 'utf8'));
  } catch {
    return {};
  }
}
function writeNote(session, note) {
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(noteOf(session), JSON.stringify(note));
}
const isWatched = (session) => {
  const { pid } = readNote(session);
  return pid !== undefined && output('ps', ['-o', 'args=', '-p', String(pid)]).includes(basename(process.argv[1]));
};

// ---- The Watch

function say(agent, worktree, moved) {
  const minutes = Math.floor((Date.now() - moved) / 60_000);
  const runs = worktree === undefined ? 'no worktree of its own is known, so its runs were not looked at' : `no run plays or waits in ${worktree}`;
  return `- ${calledOf(agent)} has stood still for ${minutes} minutes: its log says nothing new, and ${runs}`;
}

async function watch(session, logs, queues) {
  const { named = {} } = readNote(session);
  writeNote(session, { pid: process.pid, named });
  const looks = new Map();
  let before;
  let since = Date.now();
  for (;;) {
    const agents = atWorkNow(session, logs);
    if (agents.length === 0) {
      console.log('agent watch: nobody is at work, so the watch ends. Start it again with the next brief.');
      return 0;
    }
    const now = processes();
    const worktrees = linkedWorktrees();
    const look = { now, before, passed: Date.now() - since, queues };
    const still = agents.flatMap((agent) => {
      const moved = statSync(agent.path).mtimeMs;
      const worktree = Date.now() - moved < STILL_MS || named[agent.path] === moved ? undefined : worktreeOf(agent.path, worktrees);
      const stands = Date.now() - moved >= STILL_MS && named[agent.path] !== moved && before !== undefined && (worktree === undefined || !isAtWork(worktree, look));
      looks.set(agent.path, stands ? (looks.get(agent.path) ?? 0) + 1 : 0);
      return looks.get(agent.path) >= LOOKS ? [{ agent, worktree, moved }] : [];
    });
    if (still.length > 0) {
      writeNote(session, { named: { ...named, ...Object.fromEntries(still.map(({ agent, moved }) => [agent.path, moved])) } });
      console.log(
        `agent watch: ${still.length === 1 ? 'an agent stands' : `${still.length} agents stand`} still, so the watch ends.\n` +
          `${still.map(({ agent, worktree, moved }) => say(agent, worktree, moved)).join('\n')}\n` +
          'Read the end of its last run, tell it what came out, or stop it, and start the watch again (The Conductor).',
      );
      return 1;
    }
    before = new Map(now.map(({ pid, used }) => [pid, used]));
    since = Date.now();
    await pause(LOOK_MS);
  }
}

// ---- The Hook

function hook({ transcript_path: session, tool_input: input = {} }) {
  const role = roleOf([input.name, input.title, input.description], input.prompt);
  if (!isOnTickets(project()) || role === undefined || input.run_in_background === false || typeof session !== 'string' || isWatched(session)) {
    return;
  }
  const additionalContext =
    'Nobody watches the agents at work from outside. Start the watch in the background, with the longest time the app gives a command: ' +
    `\`node ${process.argv[1]} ${session}\`. Its end wakes you once an agent stands still (The Conductor).`;
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext } }));
}

function misused(why) {
  console.error(`agent watch: ${why}. ${USAGE}`);
  throw new Exit(MISUSED);
}

if (isEntryPoint(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args[0] === '--hook') {
    asHook('The Agent Watch', hook);
  } else {
    const given = { '--log': [], '--queue': [] };
    while (args[0]?.startsWith('-')) {
      const [option, value] = args.splice(0, 2);
      if (!(option in given) || value === undefined) {
        misused(option in given ? `${option} names nothing` : `${option} is no option of the watch`);
      }
      given[option].push(value);
    }
    const [session, ...more] = args;
    if (session === undefined || more.length > 0 || !existsSync(session)) {
      misused(session === undefined ? 'no session is given' : more.length > 0 ? `${more[0]} is one argument too many` : `no transcript stands at ${session}`);
    }
    const path = resolve(session);
    if (isWatched(path)) {
      console.log(`agent watch: process ${readNote(path).pid} watches this session already.`);
    } else {
      throw new Exit(await watch(path, given['--log'].map((log) => resolve(log)), given['--queue']));
    }
  }
}
