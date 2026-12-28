#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

const PACKAGE = 'coentrify';
const WIKI = 'https://coentrify.com';
const INSTALLED = join('node_modules', PACKAGE);
const SOURCE = `${INSTALLED}/src`;
const INSTALLED_MANIFEST = join(INSTALLED, 'package.json');
const CHANGELOG = join(SOURCE, 'changelog');
const CONFIG = 'coentrify.json';
const PROJECT_MANIFEST = 'package.json';
const DEPENDENCIES_INSTALL = 'npm install';
const README = new URL('../src/readme.md', import.meta.url);
const ONBOARDING = new URL('../src/onboarding.md', import.meta.url);
const GREETING = /^## Greet\n\n([\s\S]*?)\n\n```\n([\s\S]*?)^```\n\n[^\n]+\n\n```\n([\s\S]*?)^```/m;
const VERSION_PAGE = /^(\d+\.\d+\.\d+)\.md$/;
const SUMMARY = /^# .+\n+([^\n]+)/;
const INSTALL = `npm install --save-dev ${PACKAGE}`;
const RAISE = `npm install --save-dev ${PACKAGE}@latest --prefer-online`;
const raise = (version) => `npm install --save-dev ${PACKAGE}@${version} --prefer-online`;
const UPDATE_STEP = `bring this project up to date by following coentrify update, ${SOURCE}/commands.md#coentrify-update`;
const AUTOMATIC = 'automatic';
const GAME = 'game';
const EXTRACT_FLAVORS = 'extract-flavors';
const AUTOMATIC_STEP = `${CONFIG} has update on automatic, the director's setting, so the update runs with no other go. Next step: ${UPDATE_STEP}. With builders at work, the conductor hands it to an agent of its own, and a builder leaves it to the conductor.`;
const REVIEW_STEP = `${CONFIG} has update on review, the director's setting, so the update waits for their go. Next step: ask for it, then ${UPDATE_STEP}`;
const RAISE_STEP = (version) => `${CONFIG} has update on automatic, the director's setting, so the update runs with no other go. Next step: raise coentrify with ${raise(version)}, then ${UPDATE_STEP}`;
const RAISE_REVIEW_STEP = (version) => `${CONFIG} has update on review, the director's setting, so the update waits for their go. Next step: ask for it, then raise coentrify with ${raise(version)} and ${UPDATE_STEP}`;
const USAGE ='usage: npx coentrify [make-no-mistakes | update | explain | check | game [input] | extract flavors [game] | weigh]';
const HEADER = `coentrify - spec-driven development, ${WIKI}`;
const SESSION_NAME_STANDARD = 'name-the-session-after-its-project';
const AT_FLAG = '--at';
const LATEST_FLAG = '--latest';
const LOOKUP_TIMEOUT = 8000;
const VERSION = /^\d+\.\d+\.\d+$/;
const DAY_TURNS_AT_HOUR = 4;
const HOUR = 60 * 60 * 1000;
const ANNOUNCED = 'coentrify-announced';
const TICKETS = 'tickets';
const FLOW = 'flow';
const GO = "The director's words carry the go. Where they did not ask for a part of the step, such as the install, ask the director first.";

// The banner, the full one for a first setup, then the instruction from Greet itself, so the two never drift.
function greet(first = false) {
  const [, instruction, banner, full] = readFileSync(ONBOARDING, 'utf8').match(GREETING);
  process.stdout.write(first ? full : banner);
  console.log(instruction);
}

function next(step, first = false) {
  greet(first);
  console.log(HEADER);
  console.log(`Next step: ${step}`);
  console.log(GO);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function parts(version) {
  return version.split('.').map(Number);
}

function compare(first, second) {
  const [a, b] = [parts(first), parts(second)];
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

function migrations(from, to) {
  return readdirSync(CHANGELOG)
    .map((file) => file.match(VERSION_PAGE)?.[1])
    .filter((version) => version !== undefined && compare(version, from) > 0 && compare(version, to) <= 0)
    .sort(compare)
    .map((version) => `- ${version}: ${readFileSync(join(CHANGELOG, `${version}.md`), 'utf8').match(SUMMARY)?.[1] ?? ''}`);
}

// The day a session counts toward, turning at 04:00 local time, as The DEV Day says: `dec 7`.
function sessionDay(moment) {
  const day = new Date(moment.getTime() - DAY_TURNS_AT_HOUR * HOUR);
  return `${day.toLocaleString('en-US', { month: 'short' }).toLowerCase()} ${day.getDate()}`;
}

// The latest version on npm: the version after --latest, for a test, or else npm's answer within a few seconds,
// asked past npm's cache, which can hold an older version.
// Offline, or on any error, the answer is none, and the check says nothing of it.
function latestVersion(args) {
  const index = args.indexOf(LATEST_FLAG);
  if (index !== -1) {
    return args[index + 1];
  }
  const result = spawnSync('npm', ['view', PACKAGE, 'version', '--prefer-online'], { encoding: 'utf8', timeout: LOOKUP_TIMEOUT, shell: process.platform === 'win32' });
  const version = (result.stdout ?? '').trim();
  return result.status === 0 && VERSION.test(version) ? version : null;
}

// The moment of the check: now, or the local date and time after --at, for a test.
function clock(args) {
  const index = args.indexOf(AT_FLAG);
  return index === -1 ? new Date() : new Date(args[index + 1]);
}

function check(args) {
  if (!existsSync(CONFIG)) {
    console.log(`coentrify: no ${CONFIG} here. Set the project up with npx coentrify.`);
    return;
  }
  const config = readJson(CONFIG);
  checkVersion(config, args);
  console.log(role(config));
  if (Object.values(config.modules ?? {}).some((standards) => SESSION_NAME_STANDARD in standards)) {
    console.log(
      `Name this session: <project> - ${sessionDay(clock(args))}, with the project's display name for <project>, by Name The Session After Its Project, ${SOURCE}/standards/behavior/${SESSION_NAME_STANDARD}.md`,
    );
  }
}

function gitPath(flag) {
  const result = spawnSync('git', ['rev-parse', flag], { encoding: 'utf8' });
  const path = (result.stdout ?? '').trim();
  return result.status === 0 && path !== '' ? (isAbsolute(path) ? path : join(process.cwd(), path)) : null;
}

// A page a role reads: the project's own, in its standards folder, where the project keeps it, so a customized page's
// departures are read, and the installed package's otherwise.
function page(config, module, name) {
  const own = join(config.folders?.standards ?? 'standards', module, `${name}.md`);
  return existsSync(own) ? own : `${SOURCE}/standards/${module}/${name}.md`;
}

// The session's role and the pages it reads before its first reply, by the workflow. On the tickets workflow and the flow,
// the main checkout holds the conductor, and another worktree a builder or a healer.
function role(config) {
  const workflow = (name) => page(config, 'tickets-workflow', name);
  const isFlow = config.workflow === FLOW;
  if (config.workflow !== TICKETS && !isFlow) {
    return `This session works by the simple workflow, and reads its overview before its first reply: ${page(config, 'simple-workflow', 'overview')}`;
  }
  const [own, common] = [gitPath('--git-dir'), gitPath('--git-common-dir')];
  if (own !== null && own !== common) {
    return `This session runs in a worktree, so it is a builder or a healer, and reads before its first reply The Builder, ${workflow('the-builder')}, and Building A Ticket, ${workflow('building-a-ticket')}${isFlow ? `, after The Flow, ${page(config, 'flow', 'the-flow')}` : ''}`;
  }
  return `This session runs in the main checkout, so it is the conductor, and reads before its first reply The Conductor, ${workflow('the-conductor')}, and ${isFlow ? `The Flow, ${page(config, 'flow', 'the-flow')}` : `the Work Workflow, ${workflow('work-workflow')}`}`;
}

// Whether a newer version is news: a check names each newer version once, and keeps it in the git common dir,
// shared by every worktree. Outside git, every check names it.
function announce(version) {
  const common = gitPath('--git-common-dir');
  if (common === null) {
    return true;
  }
  const file = join(common, ANNOUNCED);
  if (existsSync(file) && readFileSync(file, 'utf8').trim() === version) {
    return false;
  }
  writeFileSync(file, `${version}\n`);
  return true;
}

function checkVersion(config, args) {
  if (!existsSync(INSTALLED_MANIFEST)) {
    const declared = existsSync(PROJECT_MANIFEST) && PACKAGE in (readJson(PROJECT_MANIFEST).devDependencies ?? {});
    console.log(`coentrify: the project uses coentrify, and it is not installed. Install it with ${declared ? DEPENDENCIES_INSTALL : INSTALL}.`);
    return;
  }
  const { version: project, update = AUTOMATIC } = config;
  const installed = readJson(INSTALLED_MANIFEST).version;
  if (typeof project !== 'string') {
    console.log(`coentrify: ${CONFIG} has no version. Next step: ${UPDATE_STEP}`);
  } else if (compare(installed, project) > 0) {
    if (!announce(installed)) {
      return;
    }
    console.log(`coentrify: ${CONFIG} is at ${project}, and the installed coentrify is ${installed}.`);
    console.log(update === AUTOMATIC ? AUTOMATIC_STEP : REVIEW_STEP);
    console.log('What changed for a project, by version:');
    console.log(migrations(project, installed).join('\n'));
  } else if (compare(installed, project) < 0) {
    console.log(`coentrify: ${CONFIG} is at ${project}, ahead of the installed coentrify ${installed}. Install it with ${INSTALL}@${project}.`);
  } else {
    const latest = latestVersion(args);
    if (latest && compare(latest, installed) > 0 && announce(latest)) {
      console.log(`coentrify: ${latest} is out, and the project and the installed coentrify are at ${installed}.`);
      console.log(update === AUTOMATIC ? RAISE_STEP(latest) : RAISE_REVIEW_STEP(latest));
    }
  }
}

const COMMANDS = {
  setup: () => next(`install coentrify with ${INSTALL}, then set it up in this project by following its onboarding, ${SOURCE}/onboarding.md`, true),
  'make-no-mistakes': () => next(`install coentrify with ${INSTALL}, then set it up in this project autonomously by following coentrify make no mistakes, ${SOURCE}/commands.md#coentrify-make-no-mistakes`, true),
  update: () => next(`raise coentrify to its latest version with ${RAISE}, then ${UPDATE_STEP}`),
  game: (input) =>
    next(
      `install coentrify with ${INSTALL}, then start the game by following its game onboarding, ${SOURCE}/standards/gamedev/game-onboarding.md. Ask the director for the mode before any other question${input ? `. The director's input, kept for after the mode: ${input}` : ''}`,
      true,
    ),
  [EXTRACT_FLAVORS]: (game) =>
    next(
      `install coentrify with ${INSTALL} if it is missing, then extract the flavors by following ${SOURCE}/standards/gamedev/game-flavors.md#extracting-flavors, ${game ? `for the public game ${game}` : 'from this project'}. Running the command is the director's go to file what holds for other games`,
    ),
  weigh: () =>
    next(
      `install coentrify with ${INSTALL} if it is missing, then weigh the game's choices as a whole by following ${SOURCE}/standards/gamedev/weighing-a-game.md. A finding is no verdict, and the report names what holds up too`,
    ),
  explain: () => {
    greet();
    console.log(readFileSync(README, 'utf8'));
  },
  check,
};

const args = process.argv.slice(2);
const extracting = args.slice(0, 2).join('-') === EXTRACT_FLAVORS;
const command = args[0] === GAME ? GAME : args[0] === 'check' ? 'check' : extracting ? EXTRACT_FLAVORS : args.join('-') || 'setup';
const run = COMMANDS[command];
if (run === undefined) {
  console.error(USAGE);
  process.exit(1);
}
run(command === GAME ? args.slice(1).join(' ') : command === 'check' ? args.slice(1) : extracting ? args.slice(2).join(' ') : undefined);
