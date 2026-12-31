#!/usr/bin/env node
// Clean Run: runs a command, such as a test suite, in a temporary folder of its own, and removes the folder with
// everything in it when the command ends, passed, failed or told to end.
//
// usage: clean-run.mjs -- <command> [arguments]
//
// The command finds the folder where every program looks for the temporary one: TMPDIR, TEMP and TMP. What stands in it
// at the end was left behind, and is named on one line, by kind and number. The exit code is the command's own. A run
// that is killed leaves its folder, with the process id of the script in its name and that of the command in a note, and
// the next run removes it once neither lives. The caches some tools keep in the temporary folder stay where they were.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { constants, tmpdir } from 'node:os';
import { join } from 'node:path';
import { Exit } from './exit.mjs';

const USAGE = 'usage: clean-run.mjs -- <command> [arguments]';
const PREFIX = 'clean-run-';
const RUN = /^clean-run-(\d+)-/;
const NOT_FOUND = 127;
const KINDS_SHOWN = 5;
const user = process.getuid?.() ?? 0;
// The caches of Node, Playwright and Jest, by the names each gives its own.
const CACHES = ['node-compile-cache', `playwright-transform-cache-${user}`, `jest_${user.toString(36)}`];
// The random end a program gives a temporary folder's name.
const RANDOM_END = /(?<=[-_.])(?=[a-z]*[A-Z0-9])[A-Za-z0-9]{6,}$/;
// A Mac's own temporary folder has a path so long that a socket in a folder under it passes the system's limit.
const LONG = /^(?:\/private)?\/var\/folders\//;

const outer = tmpdir();
const base = LONG.test(outer) ? '/tmp' : outer;

function lives(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code !== 'ESRCH';
  }
}

// Whether the folder is gone. One that will not go stays for a later run.
function remove(folder) {
  try {
    rmSync(folder, { recursive: true, force: true, maxRetries: 3 });
    return true;
  } catch {
    return false;
  }
}

function sweep() {
  const swept = readdirSync(base).filter((name) => {
    const owner = name.match(RUN)?.[1];
    if (owner === undefined || lives(Number(owner))) {
      return false;
    }
    const folder = join(base, name);
    const note = join(folder, 'command');
    const command = existsSync(note) ? Number(readFileSync(note, 'utf8')) : undefined;
    return !(command && lives(command)) && remove(folder);
  });
  if (swept.length > 0) {
    console.error(`clean-run: ${swept.length === 1 ? '1 folder of a run that was killed is' : `${swept.length} folders of runs that were killed are`} removed`);
  }
}

// Links each cache that stands outside into the run's folder. One the run makes for the first time moves out at its end.
function linkCaches(inner) {
  for (const name of CACHES.filter((cache) => existsSync(join(outer, cache)))) {
    symlinkSync(join(outer, name), join(inner, name));
  }
}
function keepCaches(inner) {
  for (const name of CACHES) {
    const made = lstatSync(join(inner, name), { throwIfNoEntry: false })?.isDirectory();
    if (made && !existsSync(join(outer, name))) {
      try {
        renameSync(join(inner, name), join(outer, name));
      } catch {
        // Another run made it first, or it stands on another disk, and the cache is made anew.
      }
    }
  }
}

function nameLeft(inner) {
  const names = readdirSync(inner).filter((name) => !CACHES.includes(name));
  if (names.length === 0) {
    return;
  }
  const kinds = new Map();
  for (const name of names) {
    const kind = name.replace(RANDOM_END, '*');
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  }
  const listed = [...kinds].sort(([, one], [, other]) => other - one).map(([kind, count]) => (count > 1 ? `${kind} (${count})` : kind));
  const more = listed.length > KINDS_SHOWN ? ` and ${listed.length - KINDS_SHOWN} more kinds` : '';
  const size = Math.ceil(Number(spawnSync('du', ['-sk', inner], { encoding: 'utf8' }).stdout?.split('\t')[0] || 0) / 1024);
  console.error(`clean-run: ${names.length} left behind in the temporary folder, ${size} MB, removed now: ${listed.slice(0, KINDS_SHOWN).join(', ')}${more}. The case that makes one removes it as it ends (Test Design: A Run Leaves Nothing Behind)`);
}

async function run([program, ...args]) {
  // Heard from the first moment on, so a signal to end never leaves the folder. A terminal's Ctrl-C reaches the command by itself.
  let child;
  let told;
  for (const signal of ['SIGHUP', 'SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      told = signal;
      if (signal !== 'SIGINT') {
        child?.kill(signal);
      }
    });
  }
  sweep();
  const folder = mkdtempSync(join(base, `${PREFIX}${process.pid}-`));
  const inner = join(folder, 't');
  mkdirSync(inner);
  linkCaches(inner);
  try {
    child = spawn(program, args, { stdio: 'inherit', env: { ...process.env, TMPDIR: inner, TEMP: inner, TMP: inner } });
    const ended = new Promise((resolve) => {
      child.once('error', () => resolve([NOT_FOUND, null]));
      child.once('exit', (...how) => resolve(how));
    });
    if (child.pid !== undefined) {
      writeFileSync(join(folder, 'command'), String(child.pid));
    }
    if (told !== undefined) {
      child.kill(told);
    }
    const [code, signal] = await ended;
    keepCaches(inner);
    nameLeft(inner);
    return signal === null ? code : 128 + constants.signals[signal];
  } finally {
    remove(folder);
  }
}

const split = process.argv.indexOf('--');
const words = split === -1 ? [] : process.argv.slice(split + 1);
if (words.length === 0) {
  console.error(USAGE);
  throw new Exit(1);
}
throw new Exit(await run(words));
