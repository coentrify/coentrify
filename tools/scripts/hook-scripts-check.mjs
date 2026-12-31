#!/usr/bin/env node
// The Hook Scripts Check: names the npm scripts a git hook calls that the branch lacks (Parallel Agents: Shared Hooks).
//
// usage: hook-scripts-check.mjs <hook>
//
// Run as the first step of a hook, with "$0" as the hook. Where every worktree runs the hooks of the main checkout, a new
// line on main runs at once on a branch whose package.json does not hold its script yet, and npm run --silent fails without a
// word. The check reads the npm, pnpm and yarn scripts the hook runs, holds them against package.json in the folder it runs in,
// and refuses, naming each missing script and what brings it: a rebase where the trunk holds the script, and else a line in
// package.json. A script run in another folder or package, one only a variable names and one with --if-present are left out.
import { existsSync, readFileSync } from 'node:fs';
import { git, isEntryPoint, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { basename, isUnread, programWords, simpleCommands } from './shell-words.mjs';

const NAME = 'hook scripts';
const PACKAGE = 'package.json';
const RUNNERS = new Set(['npm', 'pnpm', 'yarn']);
const RUNS = new Set(['run', 'run-script', 'rum', 'urn']);
// The scripts a runner takes by their own name.
const BY_NAME = new Set(['test', 'start']);
// What sends a run to another package, or lets a script be missing.
const ELSEWHERE = /^(?:--prefix|-C|--dir|--cwd|-w|--workspaces?|--filter|-F|-r|--recursive|--if-present)(?:=|$)/;
const REFUSED = 1;
const MISUSED = 2;

// The scripts of the project a hook's text runs, each once.
export function scriptsIn(text) {
  const found = new Set();
  for (const all of simpleCommands(text)) {
    const [program, ...args] = programWords(all);
    if (program === 'cd' || program === 'pushd') {
      break;
    }
    const own = args.slice(0, args.includes('--') ? args.indexOf('--') : undefined);
    if (!RUNNERS.has(basename(program ?? '')) || own.some((arg) => ELSEWHERE.test(arg))) {
      continue;
    }
    const [verb, script] = own.filter((arg) => !arg.startsWith('-'));
    const name = RUNS.has(verb) ? script : BY_NAME.has(verb) ? verb : undefined;
    if (name !== undefined && !isUnread(name)) {
      found.add(name);
    }
  }
  return [...found];
}

const scriptsOf = (text) => JSON.parse(text || '{}').scripts ?? {};

// The scripts the trunk's last commit holds, none where there is no such commit.
function scriptsOfTrunk(trunk) {
  try {
    return scriptsOf(git(['show', `${trunk}:${PACKAGE}`]));
  } catch {
    return {};
  }
}

function fail(code, ...lines) {
  console.error(lines.join('\n'));
  throw new Exit(code);
}

if (isEntryPoint(import.meta.url)) {
  const hook = process.argv[2];
  if (hook === undefined || !existsSync(hook)) {
    fail(MISUSED, `${NAME}: ${hook === undefined ? 'no hook was given' : `no file ${hook}`}. Call it with the hook it stands in: node <path>/hook-scripts-check.mjs "$0"`);
  }
  if (existsSync(PACKAGE)) {
    const own = scriptsOf(readFileSync(PACKAGE, 'utf8'));
    const missing = scriptsIn(readFileSync(hook, 'utf8')).filter((name) => !(name in own));
    const { trunk } = project();
    const ofTrunk = missing.length > 0 ? scriptsOfTrunk(trunk) : {};
    const behind = missing.filter((name) => name in ofTrunk);
    const nowhere = missing.filter((name) => !(name in ofTrunk));
    if (missing.length > 0) {
      fail(
        REFUSED,
        `${NAME}: ${hook} runs ${missing.length === 1 ? 'a script' : 'scripts'} ${PACKAGE} lacks on this branch, so nothing is wrong with the change itself.`,
        ...(behind.length > 0
          ? [
              `- ${behind.join(', ')}: ${trunk} has ${behind.length === 1 ? 'it' : 'them'}, and \`git rebase ${trunk}\` brings ${behind.length === 1 ? 'it' : 'them'} here. A rebase needs a clean tree, so save the change first:`,
              '  git add -A && git diff --cached --binary > <scratch folder>/change.patch',
              `  git reset --hard && git rebase ${trunk} && git apply --index --3way <scratch folder>/change.patch`,
            ]
          : []),
        ...(nowhere.length > 0 ? [`- ${nowhere.join(', ')}: ${trunk} lacks ${nowhere.length === 1 ? 'it' : 'them'} too. Add ${nowhere.length === 1 ? 'it' : 'them'} to ${PACKAGE}, or take the line out of the hook.`] : []),
        '(Parallel Agents: Shared Hooks)',
      );
    }
  }
}
