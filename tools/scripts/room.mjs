#!/usr/bin/env node
// Room: starts a heavy command only while the computer has room for it, and ends it with its caller.
//
// usage: room.mjs [--wait <minutes>] -- <command> [arguments]
//        room.mjs --list
//        room.mjs --hook, with a Claude Code PreToolUse hook's JSON on standard input
//
// room in coentrify.json names the heavy commands by their first words, heavy, and the ones that take the whole
// machine, whole. The hook refuses either one outside this script. A run with nothing beside it always starts.
// Beside another it starts only while a quarter of the memory stays free, by the most each command held before, and
// never while a person is at the computer. A command never measured runs alone. Two whole ones never run together.
// The notes of the runs and their measures stand in one folder for the whole computer, ~/.coentrify/room, so every
// project's agents see each other's. A run counts as long as one of its processes lives, so a killed caller never
// frees its place. A refusal for want of room exits 75, and a run ended past twice its longest time exits 124.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { freemem, homedir, totalmem } from 'node:os';
import { basename, join } from 'node:path';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { programWords, simpleCommands } from './shell-words.mjs';

const USAGE = 'usage: room.mjs [--wait <minutes>] -- <command> [arguments], or room.mjs --list';
const STANDARD = '(A Shared Computer Keeps Room)';
const SETTINGS = 'coentrify.json';
const FOLDER = process.env.COENTRIFY_ROOM ?? join(homedir(), '.coentrify', 'room');
const RUNS = join(FOLDER, 'runs');
const LOCK = join(FOLDER, 'lock');
const MEASURES = join(FOLDER, 'measures.json');
const INSIDE = 'COENTRIFY_ROOM_RUN';
const MAC = process.platform === 'darwin';
const GB = 1024 ** 3;
const RESERVE = 1 / 4;
const THERE_SECONDS = 5 * 60;
const LOW_PRIORITY = '10';
const LEAST_LIMIT_SECONDS = Number(process.env.COENTRIFY_ROOM_LEAST ?? 600);
const LONGEST_FACTOR = 2;
const WATCH_MS = 500;
const MEASURE_MS = MAC ? 5000 : 1000;
const FIRST_MEASURE_MS = 50;
const WAIT_MS = 1000;
const SAY_WAIT_MS = 30_000;
const KILL_AFTER_MS = 5000;
const BIRTH_SLACK_MS = 2000;
const STALE_LOCK_MS = 15_000;
const NO_ROOM = 75;
const PAST_LIMIT = 124;
const NOT_FOUND = 127;
const SIGNALS = { SIGHUP: 1, SIGINT: 2, SIGTERM: 15 };
const UNITS = { '': 1, B: 1, K: 1024, M: 1024 ** 2, G: GB, T: 1024 * GB };

const gb = (bytes) => `${(bytes / GB).toFixed(1)} GB`;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Read in one language and one time zone, so a process's birth reads the same to every agent.
const output = (command, args) => spawnSync(command, args, { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C', TZ: 'UTC' } }).stdout ?? '';

// ---- What The Computer Says

// A figure as top prints it on a Mac, such as 8192M+.
export function bytesOf(text) {
  const match = text.match(/^(\d+(?:\.\d+)?)([BKMGT]?)[+-]?$/);
  return match ? Number(match[1]) * UNITS[match[2]] : undefined;
}

export function macFree(text, total) {
  const match = text.match(/free percentage:\s*(\d+)%/);
  return match ? (Number(match[1]) / 100) * total : undefined;
}

// The seconds since the last touch of the keyboard or the mouse, from what ioreg prints on a Mac.
export function idleOf(text) {
  const match = text.match(/"HIDIdleTime"\s*=\s*(\d+)/);
  return match ? Number(match[1]) / 1e9 : undefined;
}

function idle() {
  if (MAC) {
    return idleOf(output('ioreg', ['-c', 'IOHIDSystem']));
  }
  const shown = process.env.DISPLAY ? output('xprintidle', []).trim() : '';
  return /^\d+$/.test(shown) ? Number(shown) / 1000 : undefined;
}

function machine() {
  const cap = process.constrainedMemory?.() ?? 0;
  const total = cap > 0 && cap < totalmem() ? cap : totalmem();
  const free = MAC ? macFree(output('memory_pressure', ['-Q']), total) : process.availableMemory?.();
  return { total, free: free ?? freemem(), idle: idle() };
}

// Every live process by id. A zombie has ended, and only waits for its parent to read how.
function processes() {
  const found = new Map();
  for (const line of output('ps', ['-axo', 'pid=,pgid=,rss=,stat=,lstart=']).split('\n')) {
    const match = line.match(/^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s+(.+?)\s*$/);
    if (match && !match[4].startsWith('Z')) {
      found.set(Number(match[1]), { group: Number(match[2]), held: Number(match[3]) * 1024, born: Date.parse(`${match[5]} UTC`) });
    }
  }
  return found;
}

// The memory of each process. On a Mac ps leaves compressed memory out, and top holds it.
function memory(table) {
  const held = new Map([...table].map(([pid, { held: bytes }]) => [pid, bytes]));
  if (MAC) {
    for (const line of output('top', ['-l', '1', '-stats', 'pid,mem']).split('\n')) {
      const match = line.match(/^\s*(\d+)\*?\s+(\S+)\s*$/);
      const bytes = match && bytesOf(match[2]);
      if (bytes !== undefined && bytes !== null && held.has(Number(match[1]))) {
        held.set(Number(match[1]), bytes);
      }
    }
  }
  return held;
}

// Whether a process was born when a note says, a second or two apart, since ps works the moment out anew each time.
const sameBirth = (process_, born) => process_ !== undefined && Math.abs(process_.born - born) <= BIRTH_SLACK_MS;
const membersOf = (table, group) => [...table].filter(([, { group: of }]) => of === group).map(([pid]) => pid);

// ---- The Rule

// Why a run finds no room beside the others, or undefined where it may start.
export function noRoom(wanted, others, { total, free, idle: away }) {
  if (others.length === 0) {
    return undefined;
  }
  const names = others.map(({ name }) => name).join(', ');
  const whole = others.find((other) => other.whole);
  if (wanted.whole && whole) {
    return `${wanted.name} takes the whole machine, and so does ${whole.name}, which plays now`;
  }
  if (away !== undefined && away < THERE_SECONDS) {
    return `a person is at the computer, so one heavy run plays at a time, and ${names} plays now`;
  }
  const unmeasured = [wanted, ...others].find(({ peak }) => peak === undefined);
  if (unmeasured) {
    return `${unmeasured.name} has never been measured, so it runs alone the first time, and ${names} plays now`;
  }
  const toCome = others.reduce((sum, { peak, held }) => sum + Math.max(0, peak - held), 0);
  const left = Math.max(0, free - toCome);
  const reserve = total * RESERVE;
  return left - wanted.peak < reserve
    ? `${wanted.name} needs ${gb(wanted.peak)}, ${gb(left)} is free beside ${names}, and ${gb(reserve)} of it stays free`
    : undefined;
}

// ---- The Heavy Commands

function settings() {
  const room = existsSync(SETTINGS) ? JSON.parse(readFileSync(SETTINGS, 'utf8')).room : undefined;
  return { heavy: room?.heavy ?? [], whole: room?.whole ?? [] };
}

// The words of a program past its wrappers, a timeout and its options among them, the program by its bare name.
function plain(words) {
  let rest = programWords(words);
  while (rest[0] !== undefined && basename(rest[0]) === 'timeout') {
    let at = 1;
    while (rest[at]?.startsWith('-')) {
      at += /^-[ks]$/.test(rest[at]) ? 2 : 1;
    }
    rest = programWords(rest.slice(at + 1));
  }
  // nice -n 5 leaves its number in front of the program.
  if (/^\d+$/.test(rest[0] ?? '')) {
    rest = programWords(rest.slice(1));
  }
  return rest.length > 0 ? [basename(rest[0]), ...rest.slice(1)] : [];
}

const opensWith = (words, named) => named.split(/\s+/).every((word, at) => words[at] === word);
const isNamed = (words, names) => names.some((named) => opensWith(words, named));

// Every heavy command a shell command runs, each a list of its words.
export function heavyCommands(command, { heavy, whole }) {
  return simpleCommands(command).map(plain).filter((words) => isNamed(words, [...heavy, ...whole]));
}

function hook() {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const [found] = heavyCommands(payload.tool_input?.command ?? '', settings());
  if (found) {
    console.error(
      `Refused: ${found.join(' ')} is a heavy run, and starts through the Room script, which asks for free memory first ` +
        `and ends the run with its caller: \`node ${process.argv[1]} -- ${found.join(' ')}\`. ` +
        `With \`--wait 20\` the run waits for room, up to 20 minutes ${STANDARD}.`,
    );
    throw new Exit(2);
  }
}

// ---- The Notes

const read = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return undefined;
  }
};
// Written beside and moved over, so a reader never meets half a note.
function write(file, value) {
  writeFileSync(`${file}.${process.pid}`, JSON.stringify(value, null, 2));
  renameSync(`${file}.${process.pid}`, file);
}

async function locked(work) {
  mkdirSync(RUNS, { recursive: true });
  for (;;) {
    try {
      mkdirSync(LOCK);
      break;
    } catch (error) {
      if (error.code !== 'EEXIST') {
        throw error;
      }
      const age = Date.now() - (statSync(LOCK, { throwIfNoEntry: false })?.mtimeMs ?? Date.now());
      if (age > STALE_LOCK_MS) {
        rmSync(LOCK, { recursive: true, force: true });
      }
      await pause(50);
    }
  }
  try {
    return await work();
  } finally {
    rmSync(LOCK, { recursive: true, force: true });
  }
}

// The runs that still hold a place, each with its live processes and whether its script lives. A process id is
// trusted only where the process was born when the note says, since a system hands ids out again.
function underWay(table) {
  const found = [];
  for (const name of existsSync(RUNS) ? readdirSync(RUNS).filter((file) => file.endsWith('.json')) : []) {
    const file = join(RUNS, name);
    const note = read(file);
    const leader = note && table.get(note.group);
    const pids = note && (leader === undefined || sameBirth(leader, note.born)) ? membersOf(table, note.group) : [];
    if (pids.length > 0) {
      found.push({ ...note, file, pids, kept: sameBirth(table.get(note.script), note.scriptBorn) });
    } else if (note) {
      rmSync(file, { force: true });
    }
  }
  return found;
}

function end(group, signal) {
  try {
    process.kill(-group, signal);
  } catch (error) {
    if (error.code !== 'ESRCH') {
      throw error;
    }
  }
}

async function endWhole(group) {
  end(group, 'SIGTERM');
  const until = Date.now() + KILL_AFTER_MS;
  while (Date.now() < until && membersOf(processes(), group).length > 0) {
    await pause(100);
  }
  end(group, 'SIGKILL');
}

// The most a command held before, or, for arguments never measured, the most any run of its kind held.
export function peakOf(measures, { key, kind }) {
  const alike = Object.values(measures).filter((measure) => kind !== undefined && measure.kind === kind).map(({ peak }) => peak);
  return measures[key]?.peak ?? (alike.length > 0 ? Math.max(...alike) : undefined);
}

function measured(runs, table) {
  const held = memory(table);
  const measures = read(MEASURES) ?? {};
  return runs.map((run) => ({ ...run, peak: peakOf(measures, run), held: run.pids.reduce((sum, pid) => sum + (held.get(pid) ?? 0), 0) }));
}

function ago(since) {
  const minutes = Math.floor((Date.now() - since) / 60_000);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function list() {
  const table = processes();
  const runs = measured(underWay(table), table);
  const { total, free } = machine();
  console.log(runs.length === 0 ? 'room: no heavy run plays' : `room: ${runs.length} heavy ${runs.length === 1 ? 'run plays' : 'runs play'}`);
  for (const run of runs) {
    const held = run.held < GB ? `${Math.round(run.held / 1024 ** 2)} MB` : gb(run.held);
    console.log(`- ${run.name}, for ${ago(run.since)}, holds ${held}, process ${run.group}, in ${run.folder}${run.kept ? '' : ', its caller is gone, and the next start ends it'}`);
  }
  console.log(`room: ${gb(free)} of ${gb(total)} is free`);
}

// ---- A Run

// What a run is called, and where its measure is kept: the repository, one for all its worktrees, and the command.
// The kind is the name the settings give the command, whatever its arguments.
function describe(words) {
  const { heavy, whole } = settings();
  const place = output('git', ['rev-parse', '--path-format=absolute', '--git-common-dir']).trim() || process.cwd();
  const named = [...heavy, ...whole].find((name) => opensWith(plain(words), name));
  const name = words.join(' ');
  return { name, key: `${place} ${name}`, kind: named && `${place} ${named}`, whole: isNamed(plain(words), whole) };
}

function start(words, wanted) {
  const child = spawn('nice', ['-n', LOW_PRIORITY, ...words], { detached: true, stdio: 'inherit', env: { ...process.env, [INSIDE]: '1' } });
  const table = processes();
  const file = join(RUNS, `${child.pid}.json`);
  write(file, {
    ...wanted, group: child.pid, born: table.get(child.pid)?.born, script: process.pid,
    scriptBorn: table.get(process.pid)?.born, since: Date.now(), folder: process.cwd(),
  });
  return { child, file };
}

// Starts the run where there is room, and gives the reason where there is none.
function claim(words, wanted) {
  return locked(async () => {
    const lost = underWay(processes()).filter(({ kept }) => !kept);
    await Promise.all(lost.map(({ group }) => endWhole(group)));
    const table = processes();
    const others = measured(underWay(table), table);
    const reason = noRoom({ ...wanted, peak: peakOf(read(MEASURES) ?? {}, wanted) }, others, machine());
    return reason ? { reason } : start(words, wanted);
  });
}

async function watch({ child, file }, wanted, caller, told) {
  const began = Date.now();
  const longest = read(MEASURES)?.[wanted.key]?.longest;
  const limit = longest === undefined ? Infinity : Math.max(longest * LONGEST_FACTOR, LEAST_LIMIT_SECONDS) * 1000;
  let peak = 0;
  let ending;
  let code = 0;
  const stop = (exitCode, why) => {
    if (ending === undefined) {
      code = exitCode;
      if (why) {
        console.error(`room: ${wanted.name} is ended, ${why} ${STANDARD}`);
      }
      ending = endWhole(child.pid);
    }
  };
  told.act = () => stop(told.code);
  if (told.code !== undefined) {
    told.act();
  }
  const measure = () => {
    const table = processes();
    const held = memory(table);
    peak = Math.max(peak, membersOf(table, child.pid).reduce((sum, pid) => sum + (held.get(pid) ?? 0), 0));
  };
  measure();
  const first = setTimeout(measure, FIRST_MEASURE_MS);
  const measuring = setInterval(measure, MEASURE_MS);
  const watching = setInterval(() => {
    if (process.ppid !== caller) {
      stop(128 + SIGNALS.SIGHUP, 'since its caller is gone');
    } else if (Date.now() - began > limit) {
      stop(PAST_LIMIT, `since it plays past twice the longest time it ever took, ${Math.round(longest)} seconds`);
    }
  }, WATCH_MS);
  const [childCode, signal] = await new Promise((resolve) => child.once('exit', (...how) => resolve(how)));
  clearTimeout(first);
  clearInterval(measuring);
  clearInterval(watching);
  // What the run left behind ends with it.
  await (ending ?? endWhole(child.pid));
  const natural = ending === undefined && signal === null;
  await locked(() => {
    const measures = read(MEASURES) ?? {};
    const before = measures[wanted.key] ?? {};
    if (natural && peak > 0 && childCode !== NOT_FOUND) {
      const took = (Date.now() - began) / 1000;
      measures[wanted.key] = { kind: wanted.kind, peak: Math.max(peak, before.peak ?? 0), longest: childCode === 0 ? Math.max(took, before.longest ?? 0) : before.longest };
      write(MEASURES, measures);
    }
    rmSync(file, { force: true });
  });
  if (ending !== undefined) {
    return code;
  }
  return signal === null ? childCode : 128 + (SIGNALS[signal] ?? 9);
}

// Hears every signal to end from the first moment on, and keeps it until something can act on it.
function listen() {
  const told = { code: undefined, act: undefined };
  for (const [signal, number] of Object.entries(SIGNALS)) {
    process.on(signal, () => {
      told.code ??= 128 + number;
      told.act?.();
    });
  }
  return told;
}

// Waits a while, or until the script is told to end.
function pauseUnlessTold(milliseconds, told) {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, milliseconds);
    told.act = () => {
      clearTimeout(timer);
      resolve();
    };
  });
}

async function run(words, waitMinutes) {
  if (process.env[INSIDE]) {
    const inner = spawnSync(words[0], words.slice(1), { stdio: 'inherit' });
    return inner.error ? NOT_FOUND : inner.status ?? 1;
  }
  // Both come before anything else, since a caller that goes or a signal that comes while the run starts would
  // leave the run behind.
  const caller = process.ppid;
  const told = listen();
  const wanted = describe(words);
  const until = Date.now() + waitMinutes * 60_000;
  let said = 0;
  for (;;) {
    const claimed = await claim(words, wanted);
    if (claimed.child) {
      return watch(claimed, wanted, caller, told);
    }
    if (told.code !== undefined) {
      return told.code;
    }
    if (Date.now() >= until) {
      console.error(`room: ${claimed.reason}. Do other work first, or wait for room with \`--wait 20\`. \`room.mjs --list\` shows what plays ${STANDARD}`);
      return NO_ROOM;
    }
    if (Date.now() - said > SAY_WAIT_MS) {
      said = Date.now();
      console.error(`room: waits, since ${claimed.reason}`);
    }
    await pauseUnlessTold(WAIT_MS, told);
    if (told.code !== undefined) {
      return told.code;
    }
    if (process.ppid !== caller) {
      return 128 + SIGNALS.SIGHUP;
    }
  }
}

if (isEntryPoint(import.meta.url)) {
  const args = process.argv.slice(2);
  const split = args.indexOf('--');
  const options = split === -1 ? args : args.slice(0, split);
  const words = split === -1 ? [] : args.slice(split + 1);
  const wait = options[0] === '--wait' ? Number(options[1]) : 0;
  if (options[0] === '--hook') {
    hook();
  } else if (options[0] === '--list') {
    list();
  } else if (words.length === 0 || !(wait >= 0) || (options.length > 0 && options[0] !== '--wait')) {
    console.error(USAGE);
    throw new Exit(1);
  } else {
    throw new Exit(await run(words, wait));
  }
}
