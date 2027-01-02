#!/usr/bin/env node
// The Coentrify JSON Check: keeps a project's coentrify.json true.
//
// usage: coentrify-json-check.mjs [--staged]
//
// Run from the root of the project. It fails when the file does not parse, a folder it names is missing, a
// standard it lists is not on disk, a state is not tracked or customized, a choice holds a value it does not
// take, a record is neither known nor on disk, filing stands without contributor: true, trunk or promoted names no branch, a check names no base script of the installed package, or a
// library lacks its source.
//
// With --staged, as a step of the pre-commit hook, it reads the staged file, and also refuses a commit that
// changes a tracked standard by hand. The commit passes once the standard's state is customized, when the
// commit changes the version, as an update does, when it adopts a standard, which brings the links to it
// back, or when the staged file matches its source in the installed coentrify, apart from the links the
// unlink script removes. A commit that touches neither coentrify.json, the package files nor the standards
// ends the staged check at once.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { finish, git, project, stagedPaths } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const NAME = 'coentrify.json';
const FILE = 'coentrify.json';
const CLAUDE_SETTINGS = '.claude/settings.json';
const HOOK_WRAPPER = /\b(?:npm|pnpm|yarn)\s+(?:run|run-script)\b/;
const STAGED_FLAG = '--staged';
const STATES = ['tracked', 'customized'];
const TRACKED = 'tracked';
const CHOICES = ['automatic', 'review'];
const CHOICE_KEYS = ['healing', 'filing', 'update', 'push'];
const LEVELS = ['direction', 'concept', 'system', 'thing', 'detail'];
const TALKS = ['studio', 'questions', 'stream'];
// What a project wrote as its agency up to 0.11, and what says the same now.
const AGENCIES = {
  manual: { designControl: 'thing' },
  assisted: { designControl: 'thing' },
  guided: { designControl: 'thing', talk: 'questions', push: 'automatic' },
  streamer: { designControl: 'direction', talk: 'stream', push: 'automatic' },
  autonomous: { designControl: 'direction', push: 'automatic' },
};
const isTable = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const RECORDS = ['log', 'activity', 'changelog', 'healing-log', 'lessons', 'playtests', 'quality', 'user-tests', 'walks'];
const DEFAULT_DOCS = 'docs';
const VISIBILITIES = ['private', 'public'];
const ROOM_KEYS = ['heavy', 'whole'];
const SOURCE_KEY = 'source';
const DOMAIN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const DEFAULT_PACKAGE = 'coentrify';
const DEFAULT_STANDARDS = 'standards';
const MARKDOWN = '.md';
const SCRIPT = '.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
const UNLINK_SCRIPT = join(HERE, 'unlink-missing-standards.mjs');
const READ_IT = '(coentrify.json)';

function isFolder(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

// Every standard the file lists, by module/name, with its state.
function standardsOf(config) {
  const found = new Map();
  for (const [module, standards] of Object.entries(config?.modules ?? {})) {
    for (const [name, state] of Object.entries(standards ?? {})) {
      if (name !== SOURCE_KEY) {
        found.set(`${module}/${name}`, state);
      }
    }
  }
  return found;
}

// Whether a value is a name git takes for a branch.
function isBranch(name) {
  return typeof name === 'string' && name !== '' && spawnSync('git', ['check-ref-format', '--branch', name], { encoding: 'utf8' }).status === 0;
}

function parse(text, where) {
  try {
    return JSON.parse(text);
  } catch (error) {
    finish(NAME, [`${where} does not parse: ${error.message}. Write it as valid JSON ${READ_IT}`]);
    return undefined;
  }
}

function validate(config) {
  const problems = [];
  const standardsFolder = config.folders?.standards ?? DEFAULT_STANDARDS;
  for (const [role, folder] of Object.entries(config.folders ?? {})) {
    if (!isFolder(folder)) {
      problems.push(`the ${role} folder, ${folder}, does not exist. Create it, or name the folder the project uses ${READ_IT}`);
    }
  }
  for (const [standard, state] of standardsOf(config)) {
    if (!existsSync(join(standardsFolder, `${standard}${MARKDOWN}`))) {
      problems.push(`${standard} is listed and not on disk at ${standardsFolder}/${standard}${MARKDOWN}. Take it off the list, or bring its file back ${READ_IT}`);
    }
    if (!STATES.includes(state)) {
      problems.push(`${standard} is ${state}. A state is tracked or customized ${READ_IT}`);
    }
  }
  for (const key of CHOICE_KEYS) {
    if (key in config && !CHOICES.includes(config[key])) {
      problems.push(`${key} is ${config[key]}. It takes automatic or review ${READ_IT}`);
    }
  }
  if ('records' in config && !Array.isArray(config.records)) {
    problems.push(`records is no list. It lists each record kept ${READ_IT}`);
  }
  for (const record of Array.isArray(config.records) ? config.records : []) {
    const place = join(config.folders?.docs ?? DEFAULT_DOCS, 'records', String(record));
    if (!RECORDS.includes(record) && !existsSync(place) && !existsSync(`${place}${MARKDOWN}`)) {
      problems.push(`records lists ${record}, which coentrify does not know and which does not stand at ${place}. The known ones are ${RECORDS.join(', ')} ${READ_IT}`);
    }
  }
  if ('filing' in config && config.contributor !== true) {
    problems.push(`filing stands without contributor: true. Set contributor, or take filing out ${READ_IT}`);
  }
  if ('agency' in config) {
    const { push, ...said } = AGENCIES[config.agency] ?? AGENCIES.manual;
    const lines = JSON.stringify({ ...said, ...(push && !('push' in config) ? { push } : {}) }).slice(1, -1).replaceAll('":', '": ').replaceAll(',"', ', "');
    problems.push(`agency is gone since 0.12.0. Write ${lines} in its place, or the level the director wants per area (Design Control, coentrify-json.md)`);
  }
  if ('designControl' in config) {
    const levels = isTable(config.designControl) ? config.designControl : { default: config.designControl };
    for (const [area, level] of Object.entries({ default: undefined, ...levels }).filter(([, one]) => !LEVELS.includes(one))) {
      problems.push(`designControl ${area === 'default' ? 'has a default of' : `for ${area} is`} ${level ?? 'nothing'}. A level is ${LEVELS.join(', ')} ${READ_IT}`);
    }
  }
  if ('talk' in config && !TALKS.includes(config.talk)) {
    problems.push(`talk is ${config.talk}. It takes ${TALKS.join(', ')} ${READ_IT}`);
  }
  if ('visibility' in config && !VISIBILITIES.includes(config.visibility)) {
    problems.push(`visibility is ${config.visibility}. It takes private or public ${READ_IT}`);
  }
  for (const [check, state] of Object.entries(config.checks ?? {})) {
    if (!STATES.includes(state)) {
      problems.push(`the check ${check} is ${state}. A state is tracked or customized ${READ_IT}`);
    }
    if (!existsSync(join(HERE, `${check}${SCRIPT}`))) {
      problems.push(`the check ${check} names no base script of the installed package. Name one of tools/scripts, or take it out ${READ_IT}`);
    }
  }
  if ('wikiDomain' in config && !(typeof config.wikiDomain === 'string' && DOMAIN.test(config.wikiDomain))) {
    problems.push(`wikiDomain is ${config.wikiDomain}. It takes a name of lowercase letters, digits and hyphens, such as lamp ${READ_IT}`);
  }
  if ('builders' in config && !(Number.isInteger(config.builders) && config.builders > 0)) {
    problems.push(`builders is ${config.builders}. It takes a positive whole number of builders ${READ_IT}`);
  }
  if ('trunk' in config && !isBranch(config.trunk)) {
    problems.push(`trunk is ${config.trunk}. It takes the name of a branch, such as main or dev ${READ_IT}`);
  }
  if ('promoted' in config && !(Array.isArray(config.promoted) && config.promoted.every(isBranch))) {
    problems.push(`promoted is ${JSON.stringify(config.promoted)}. It takes a list of branch names, such as ["acc", "main"] ${READ_IT}`);
  }
  if ('tags' in config && (config.tags === null || typeof config.tags !== 'object' || Array.isArray(config.tags))) {
    problems.push(`tags is no table. It names a list of pages per tag ${READ_IT}`);
  } else {
    for (const [tag, pages] of Object.entries(config.tags ?? {})) {
      if (!DOMAIN.test(tag)) {
        problems.push(`the tag ${tag} is no name of lowercase letters, digits and hyphens ${READ_IT}`);
      }
      if (!Array.isArray(pages)) {
        problems.push(`the tag ${tag} holds no list of pages ${READ_IT}`);
      }
      for (const page of Array.isArray(pages) ? pages : []) {
        if (typeof page !== 'string' || !existsSync(page)) {
          problems.push(`the tag ${tag} names ${page}, which is not on disk. Write its path from the root of the project ${READ_IT}`);
        }
      }
    }
  }
  if ('room' in config) {
    const lists = Object.entries(config.room ?? {});
    if (config.room === null || typeof config.room !== 'object' || Array.isArray(config.room) || lists.length === 0) {
      problems.push(`room is no table. It names the heavy commands under heavy, and the ones that take the whole machine under whole ${READ_IT}`);
    }
    for (const [name, commands] of Array.isArray(config.room) ? [] : lists) {
      if (!ROOM_KEYS.includes(name)) {
        problems.push(`room holds ${name}. It takes heavy and whole ${READ_IT}`);
      } else if (!Array.isArray(commands) || !commands.every((command) => typeof command === 'string' && command.trim() !== '')) {
        problems.push(`${name} under room is no list of commands. Name each by its first words, such as "npm run test:e2e" ${READ_IT}`);
      }
    }
  }
  if ('imageCapKb' in config && !(typeof config.imageCapKb === 'number' && config.imageCapKb > 0)) {
    problems.push(`imageCapKb is ${config.imageCapKb}. It takes a positive number of KB ${READ_IT}`);
  }
  for (const [library, settings] of Object.entries(config.libraries ?? {})) {
    if (!settings?.source) {
      problems.push(`the library ${library} has no source. Name the repository it comes from ${READ_IT}`);
    }
    if (settings && 'filing' in settings && !CHOICES.includes(settings.filing)) {
      problems.push(`the library ${library} has a filing of ${settings.filing}. It takes automatic or review ${READ_IT}`);
    }
  }
  return problems;
}

// Whether a standard's staged text is its source in the installed coentrify, apart from the links the unlink
// script removes, read against the standards the project holds.
function matchesSource(config, standard, staged) {
  const source = join('node_modules', config.package ?? DEFAULT_PACKAGE, 'src', DEFAULT_STANDARDS, `${standard}${MARKDOWN}`);
  if (!existsSync(source)) {
    return false;
  }
  const text = readFileSync(source, 'utf8');
  if (text === staged) {
    return true;
  }
  const standardsFolder = config.folders?.standards ?? DEFAULT_STANDARDS;
  const root = mkdtempSync(join(tmpdir(), 'coentrify-json-'));
  try {
    const copy = join(root, standardsFolder);
    for (const path of git(['ls-files', '--', standardsFolder]).split('\n').filter((file) => file.endsWith(MARKDOWN))) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), '');
    }
    const target = join(copy, `${standard}${MARKDOWN}`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
    spawnSync(process.execPath, [UNLINK_SCRIPT, copy], { encoding: 'utf8' });
    return readFileSync(target, 'utf8') === staged;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function stagedProblems(config) {
  const headText = spawnSync('git', ['show', `HEAD:${FILE}`], { encoding: 'utf8' });
  const head = headText.status === 0 ? parse(headText.stdout, `${FILE} at HEAD`) : undefined;
  if (head === undefined || head.version !== config.version) {
    return [];
  }
  const before = standardsOf(head);
  const now = standardsOf(config);
  if ([...now.keys()].some((standard) => !before.has(standard))) {
    return [];
  }
  const standardsFolder = config.folders?.standards ?? DEFAULT_STANDARDS;
  const problems = [];
  for (const path of git(['diff', '--cached', '--name-only', '--diff-filter=M', '--', standardsFolder]).split('\n').filter(Boolean)) {
    const standard = path.slice(standardsFolder.length + 1, -MARKDOWN.length);
    if (now.get(standard) === TRACKED && !matchesSource(config, standard, git(['show', `:${path}`]))) {
      problems.push(`${path} is tracked and changed by hand. Set it to customized, with its reason in standards/decisions.md, or bring it back to its source ${READ_IT}`);
    }
  }
  return problems;
}

// Checks .claude/settings.json for hook commands wrapped in npm/pnpm/yarn run, which add CLI startup overhead on every
// tool call and turn end (Thin Wrappers In CI And Hooks).
function claudeSettingsProblems(staged) {
  const stagedSettings = staged && spawnSync('git', ['cat-file', '-e', `:${CLAUDE_SETTINGS}`]).status === 0;
  if (!stagedSettings && !existsSync(CLAUDE_SETTINGS)) {
    return [];
  }
  const text = stagedSettings ? git(['show', `:${CLAUDE_SETTINGS}`]) : readFileSync(CLAUDE_SETTINGS, 'utf8');
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return [];
  }
  const problems = [];
  for (const [event, groups] of Object.entries(data?.hooks ?? {})) {
    for (const group of Array.isArray(groups) ? groups : []) {
      for (const entry of Array.isArray(group?.hooks) ? group.hooks : []) {
        const command = entry?.command;
        if (typeof command === 'string' && HOOK_WRAPPER.test(command)) {
          problems.push(
            `${CLAUDE_SETTINGS} wraps a ${event} hook in a package runner ("${command}"). Call \`node <script>\` directly, or batch hooks through \`node node_modules/coentrify/src/tools/scripts/run-hooks.mjs\` (Thin Wrappers In CI And Hooks)`,
          );
        }
      }
    }
  }
  return problems;
}

const staged = process.argv.includes(STAGED_FLAG);
const READS = [FILE, CLAUDE_SETTINGS, 'package.json', 'package-lock.json'];
const standardsRoot = `${project().standards}/`;
if (staged && !stagedPaths().some((path) => READS.includes(path) || path.startsWith(standardsRoot))) {
  throw new Exit(0);
}
const inIndex = staged && spawnSync('git', ['cat-file', '-e', `:${FILE}`]).status === 0;
if (!inIndex && !existsSync(FILE)) {
  finish(NAME, [`there is no ${FILE} at the root of the project. Write it as the onboarding does ${READ_IT}`]);
}
const config = parse(inIndex ? git(['show', `:${FILE}`]) : readFileSync(FILE, 'utf8'), FILE);
finish(NAME, [...validate(config), ...claudeSettingsProblems(staged), ...(staged ? stagedProblems(config) : [])]);
