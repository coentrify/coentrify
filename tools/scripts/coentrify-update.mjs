#!/usr/bin/env node
// Works out a coentrify update from the installed package, so the agent only handles what needs judgment.
//
// usage: coentrify-update.mjs [--apply]
//        coentrify-update.mjs --adopt <module>[/<standard>]...
//        coentrify-update.mjs --answered
//
// Run from the root of the project, once the package that coentrify.json names is raised to the new
// version. The update runs from the project's version to the installed one. The script fetches the
// project's version of the package from npm to compare, and keeps it in node_modules/.cache.
//
// Without --apply it prints the plan. With --apply it also replaces every tracked standard that changed,
// its line in the module's overview and its entry in the module's budget list, adopts each new standard a
// replaced tracked standard now rests on or a migration asks every project for, with its overview line and its budget entry, and writes the new
// version to coentrify.json. The rest stays with the agent, as the plan says:
// - the migrations between the two versions, oldest first: what the project changes in its own setup
// - a line of the decisions that links a filing one of the new versions answers, with the answer, since the exception it
//   gives the reason for may have lost it
// - a customized standard that changed, to show the director
// - a standard that was renamed, moved or removed at the source
// - a new standard that a replaced tracked standard now links to, or that a migration asks every project for, which --apply adopts with its part pages, unless it shares its
//   name with a standard of the project's own. A part split off a standard the project left out is offered with its whole
//   named, and required only where a migration asks every project for it
// - a standard a migration links that the project has not adopted, new or not, with who the line is for and the command
//   that adopts it, since whoever applies the line decides whether it is for the project
// - a new standard in a module the project adopted, one in a module it did not adopt, and a new module, worth considering
// - the overview line of a customized standard that changed, to show the director
// - a tool spec that changed, so the project rebuilds what it built from it, apart from the spec of a base
//   script the project runs tracked, which the update itself brings
// - a tool spec removed at the source, named by its old path, so the project removes what it built from it
// - a base script that changed, for a check the project runs customized, to bring its own in line
// - a base script that changed, for a check the project runs tracked, one it imports included, with its difference, since
//   the new one runs from the next commit on
// - a gate the project runs tracked that changed, tried here on an ordinary call that has to pass, with what it said. A gate
//   that refuses is asked again in a scratch copy with the right reasons taken away, so a wrong one behind them shows
// - the unlink script, once the replaced standards bring their links back
//
// With --adopt it adopts the standards and modules the director accepted, once the project is at the
// installed version and the files it writes are committed, while other changes may stay: it copies them in with their budget entries, lists
// them as tracked, adds their overview lines and a new module's line in the index, brings every tracked
// standard back to the package's text and runs the unlink script, so the links to the adopted standards
// return and the others stay words. It lists each customized standard whose source links an adopted
// standard that its own text does not, for the agent to add the link where it fits.
//
// With --answered it reads the changelog of every version up to the installed one, for the exceptions an earlier update
// passed by, and lists the answered lines that name a standard or a check customized now. The others are named by number.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { Exit } from './exit.mjs';
import { inLine } from './next-work.mjs';

const FILE = 'coentrify.json';
const APPLY_FLAG = '--apply';
const ADOPT_FLAG = '--adopt';
const ANSWERED_FLAG = '--answered';
const USAGE = 'usage: coentrify-update.mjs [--apply], or coentrify-update.mjs --adopt <module>[/<standard>]..., or coentrify-update.mjs --answered';
const DEFAULT_PACKAGE = 'coentrify';
const NODE_MODULES = 'node_modules';
const CACHE = `${NODE_MODULES}/.cache`;
const PACKAGE_MANIFEST = 'package.json';
const SOURCE_FOLDER = 'src';
const TARBALL_ROOT = 'package';
const STANDARDS = 'standards';
const SPECS = 'tools/specs';
const BASE_SCRIPTS = 'tools/scripts';
const MIGRATIONS = 'changelog/migrations';
const VERSION_PAGE = /^(\d+\.\d+\.\d+)\.md$/;
const CHANGELOG = 'changelog';
const DECISIONS = 'decisions.md';
const ISSUE = /(?:\/issues\/|(?<![\w/&.(-])(?:coentrify)?#)(\d+)(?![\w-])/g;
const LIST_MARK = /^\s*- /;
const EXCERPT = 160;
const EVERY_PROJECT = '- Every project - ';
const AUDIENCE = /^- (.+?) - /;
const LINKED_STANDARD = /\/standards\/([^/)#]+)\/([^/)#]+)\.md/g;
const SCRIPT = '.mjs';
const TEXT_PAGE = /\.(md|json)$/;
const CUSTOMIZED = 'customized';
const INDEX_PAGE = 'overview.md';
const BUDGET_LIST = 'budget-exceptions.json';
const MARKDOWN = '.md';
const MODULE_SOURCE = 'source';
const TRACKED = 'tracked';
const FIRST_VERSION_ON_NPM = '0.1.0';
const STANDARD_PATH = /^standards\/([^/]+)\/([^/]+)\.md$/;
const TITLE = /^# (.+)$/m;
const OVERVIEW_LINE = /^- \[[^\]]+\]\(([^)/]+)\.md\)/;
const MODULE_LINE = /^- \[[^\]]+\]\(([^)/]+)\/overview\.md\)/;
const NAME = /^[a-z0-9][a-z0-9-]*$/;
const MODULE_ABOUT = /^- \[[^\]]+\]\([^)]+\)(?: - )?/;
const UNLINK_SCRIPT = fileURLToPath(new URL('unlink-missing-standards.mjs', import.meta.url));
const BLOCK = 512;
const FILE_TYPES = new Set(['0', '\0']);
const FOLDER_TYPE = '5';
const PAX_TYPE = 'x';
const PAX_PATH = /^\d+ path=(.*)$/;
const IMPORTED = /from '\.\/([\w-]+)\.mjs'/g;
const REFUSED = 2;
const ON_WINDOWS = process.platform === 'win32';

function fail(message) {
  console.error(message);
  throw new Exit(1);
}

function versionKey(version) {
  return version.split('.').map(Number);
}

function compareVersions(a, b) {
  const [left, right] = [versionKey(a), versionKey(b)];
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }
  return 0;
}

function isFolder(path) {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function text(bytes, start, length) {
  const field = bytes.subarray(start, start + length);
  const end = field.indexOf(0);
  return field.subarray(0, end === -1 ? field.length : end).toString('utf8');
}

// A plain file or folder that stays inside the folder it is unpacked into.
function isSafe(name, type) {
  const parts = name.split('/');
  return (FILE_TYPES.has(type) || type === FOLDER_TYPE) && !isAbsolute(name) && !name.startsWith('/') && !parts.includes('..');
}

// Unpacks a gzipped tarball into a folder, plain files and folders only.
function unpack(tarball, folder) {
  const bytes = gunzipSync(readFileSync(tarball));
  let offset = 0;
  let paxPath = null;
  while (offset + BLOCK <= bytes.length) {
    const header = bytes.subarray(offset, offset + BLOCK);
    if (header.every((byte) => byte === 0)) {
      break;
    }
    const size = parseInt(text(header, 124, 12).trim() || '0', 8);
    const type = String.fromCharCode(header[156]);
    const prefix = text(header, 257, 5) === 'ustar' ? text(header, 345, 155) : '';
    const data = bytes.subarray(offset + BLOCK, offset + BLOCK + size);
    offset += BLOCK + Math.ceil(size / BLOCK) * BLOCK;
    if (type === PAX_TYPE) {
      const record = data.toString('utf8').split('\n').map((line) => line.match(PAX_PATH)).find(Boolean);
      paxPath = record ? record[1] : null;
      continue;
    }
    const name = paxPath ?? (prefix ? `${prefix}/${text(header, 0, 100)}` : text(header, 0, 100));
    paxPath = null;
    if (!isSafe(name, type)) {
      continue;
    }
    const target = join(folder, ...name.split('/'));
    if (type === FOLDER_TYPE) {
      mkdirSync(target, { recursive: true });
    } else {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, data);
    }
  }
}

// The source of the project's version, unpacked from npm into the cache once.
function fetch(packageName, version) {
  const folder = `${CACHE}/${packageName}/${version}`;
  const source = `${folder}/${TARBALL_ROOT}/${SOURCE_FOLDER}`;
  if (isFolder(source)) {
    return source;
  }
  mkdirSync(folder, { recursive: true });
  const result = spawnSync('npm', ['pack', `${packageName}@${version}`, '--pack-destination', folder, '--json'], {
    encoding: 'utf8',
    shell: ON_WINDOWS,
  });
  if (result.status !== 0) {
    fail(`update: npm pack ${packageName}@${version} failed: ${(result.stderr ?? '').trim()}`);
  }
  unpack(join(folder, JSON.parse(result.stdout)[0].filename), folder);
  if (!isFolder(source)) {
    fail(`update: ${packageName}@${version} holds no source to compare with.`);
  }
  return source;
}

// Rows of git diff between two copies of a folder, with paths relative to the source.
function changes(old, current, folder, ...options) {
  const result = spawnSync(
    'git',
    ['diff', '--no-index', '--no-color', '--no-ext-diff', ...options, `${old}/${folder}`, `${current}/${folder}`],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  if (result.status === null || result.status > 1) {
    fail(`update: git diff failed: ${(result.stderr ?? '').trim()}`);
  }
  const prefixes = [`${old}/`, `${current}/`].sort((a, b) => b.length - a.length);
  const relative = (path) => {
    const prefix = prefixes.find((candidate) => path.startsWith(candidate));
    return prefix ? path.slice(prefix.length) : path;
  };
  return result.stdout
    .split('\n')
    .filter((row) => row !== '')
    .map((row) => row.split('\t').map(relative).join('\t'));
}

function title(source, path) {
  const match = readFileSync(`${source}/${path}`, 'utf8').match(TITLE);
  return match ? match[1] : path;
}

function overviewLines(content, pattern = OVERVIEW_LINE) {
  const lines = new Map();
  for (const line of content.split('\n')) {
    const match = line.match(pattern);
    if (match) {
      lines.set(match[1], line);
    }
  }
  return lines;
}

function overview(source, module) {
  const path = `${source}/${STANDARDS}/${module}/${INDEX_PAGE}`;
  return existsSync(path) ? overviewLines(readFileSync(path, 'utf8')) : new Map();
}

// The lines of every module in a source's index.
function moduleLines(source) {
  const path = `${source}/${STANDARDS}/${INDEX_PAGE}`;
  return existsSync(path) ? overviewLines(readFileSync(path, 'utf8'), MODULE_LINE) : new Map();
}

// The standards of a module in a source, by name.
function standardsIn(source, module) {
  const path = `${source}/${STANDARDS}/${module}`;
  return isFolder(path)
    ? readdirSync(path)
        .filter((file) => file.endsWith(MARKDOWN) && file !== INDEX_PAGE)
        .map((file) => file.slice(0, -MARKDOWN.length))
        .sort()
    : [];
}

// Inserts a line after the nearest line before it in the source's order, or before the nearest line after it.
// Returns null when neither is there.
function insertLine(content, pattern, order, name, line) {
  const present = overviewLines(content, pattern);
  const at = order.indexOf(name);
  const before = order.slice(0, at).reverse().find((other) => present.has(other));
  const after = order.slice(at + 1).find((other) => present.has(other));
  const rows = content.split('\n');
  if (before !== undefined) {
    rows.splice(rows.indexOf(present.get(before)) + 1, 0, line);
  } else if (after !== undefined) {
    rows.splice(rows.indexOf(present.get(after)), 0, line);
  } else {
    return null;
  }
  return rows.join('\n');
}

function standardOf(path) {
  const match = path.match(STANDARD_PATH);
  if (!match || `${match[2]}.md` === INDEX_PAGE) {
    return null;
  }
  return [match[1], match[2]];
}

function readList(path) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
}

// The same value with the keys of every object sorted, so two lists compare by their entries alone.
function canonical(value) {
  return JSON.stringify(value, (key, inner) =>
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => a.localeCompare(b)))
      : inner,
  );
}

// A module's budget list with the entry of every tracked standard taken from the source: added, changed or
// removed. The project's other entries stay. Returns null when the list stays as it is.
function mergedBudget(module) {
  const own = readList(join(folder, module, BUDGET_LIST));
  const source = readList(`${current}/${STANDARDS}/${module}/${BUDGET_LIST}`) ?? {};
  const tracked = ([file]) => config.modules[module]?.[file.slice(0, -MARKDOWN.length)] === TRACKED;
  const merged = Object.fromEntries(
    [...Object.entries(own ?? {}).filter((entry) => !tracked(entry)), ...Object.entries(source).filter(tracked)].sort(([a], [b]) =>
      a.localeCompare(b),
    ),
  );
  const same = own === null ? Object.keys(merged).length === 0 : canonical(own) === canonical(merged);
  return same ? null : `${JSON.stringify(merged, null, 2)}\n`;
}

// Adopts the standards and modules the director accepted, once the project is at the installed version.
function adopt(targets) {
  if (compareVersions(start, end) !== 0) {
    fail(`update: the project is at ${start} and the installed ${packageName} is ${end}. Update the project to ${end} first, then adopt.`);
  }
  const chosen = [];
  const listed = [];
  for (const target of targets) {
    const [module, name, ...rest] = (target.endsWith(MARKDOWN) ? target.slice(0, -MARKDOWN.length) : target).split('/');
    if (!NAME.test(module) || (name !== undefined && !NAME.test(name)) || rest.length > 0) {
      fail(`update: ${target} names no module or standard. Name one as <module> or <module>/<standard>.`);
    }
    if (MODULE_SOURCE in (config.modules[module] ?? {})) {
      fail(`update: ${module} has a source of its own, so it is not adopted from ${packageName}.`);
    }
    const names = name === undefined ? standardsIn(current, module) : [name];
    if (names.length === 0) {
      fail(`update: ${packageName} ${end} has no module ${module}.`);
    }
    for (const each of names) {
      const id = `${module}/${each}`;
      if (`${each}${MARKDOWN}` === INDEX_PAGE || !existsSync(`${current}/${STANDARDS}/${id}${MARKDOWN}`)) {
        fail(`update: ${packageName} ${end} has no standard ${id}.`);
      }
      if (config.modules[module]?.[each] !== undefined) {
        listed.push(id);
      } else if (existsSync(join(folder, module, `${each}${MARKDOWN}`))) {
        fail(`update: ${id} has the same name as one of the project's own standards. Show the director, nothing was adopted.`);
      } else if (!chosen.some(([other, otherName]) => other === module && otherName === each)) {
        chosen.push([module, each]);
      }
    }
  }
  if (listed.length) {
    console.log(`Listed in ${FILE} already, left as they are: ${listed.join(', ')}`);
  }
  if (chosen.length === 0) {
    console.log('Nothing to adopt.');
    return;
  }
  const busy = pendingWrites(chosen);
  if (busy.length) {
    fail(`update: files the adoption writes have changes that are not committed: ${busy.join(', ')}. Commit them first, so no change is lost. Changes to other files may stay.`);
  }

  const byHand = bringIn(chosen);

  for (const [module, standards] of Object.entries(config.modules)) {
    if (MODULE_SOURCE in standards) {
      continue;
    }
    for (const [name, state] of Object.entries(standards)) {
      const source = `${current}/${STANDARDS}/${module}/${name}${MARKDOWN}`;
      const target = join(folder, module, `${name}${MARKDOWN}`);
      if (state === TRACKED && existsSync(source) && existsSync(target)) {
        writeFileSync(target, readFileSync(source, 'utf8'));
      }
    }
  }
  writeFileSync(FILE, `${JSON.stringify(config, null, 2)}\n`);
  const unlink = spawnSync(process.execPath, [UNLINK_SCRIPT, folder], { stdio: ['ignore', 'ignore', 'inherit'] });
  if (unlink.status !== 0) {
    fail(`update: the unlink script failed. Run it again by hand: node ${UNLINK_SCRIPT} ${folder}`);
  }

  console.log(`\nAdopted ${chosen.length} standard${chosen.length === 1 ? '' : 's'}, and brought the links to them back in the tracked standards:`);
  for (const [module, name] of chosen) {
    console.log(`- ${module}/${name}`);
  }
  for (const item of byHand) {
    console.log(`- Add ${item} by hand.`);
  }
  const unlinked = customizedLinking(chosen);
  if (unlinked.length) {
    console.log('\nCustomized standards whose source links an adopted standard, the link to add by hand where it fits:');
    for (const [id, target] of unlinked) {
      console.log(`- ${id} links ${target}`);
    }
  }
  console.log('Set the adopted standards up in full, and commit the adoption on its own: stage the files it wrote by name.');
}

// The files an adoption writes that have changes not committed: coentrify.json, the index, the adopted
// standards, their modules' overviews and budget lists, and every tracked standard, set back to its source.
function pendingWrites(chosen) {
  const writes = new Set([FILE, join(folder, INDEX_PAGE)]);
  for (const [module, name] of chosen) {
    writes.add(join(folder, module, `${name}${MARKDOWN}`));
    writes.add(join(folder, module, INDEX_PAGE));
    writes.add(join(folder, module, BUDGET_LIST));
  }
  for (const [module, standards] of Object.entries(config.modules)) {
    for (const [name, state] of Object.entries(standards)) {
      if (state === TRACKED) {
        writes.add(join(folder, module, `${name}${MARKDOWN}`));
      }
    }
  }
  const status = spawnSync('git', ['status', '--porcelain', '-z', '--untracked-files=all', '--', folder, FILE], { encoding: 'utf8' });
  if (status.status !== 0) {
    return [];
  }
  const paths = status.stdout.split('\0').filter(Boolean).map((entry) => entry.slice(3));
  return [...new Set(paths.map((path) => join(path)).filter((path) => writes.has(path)))].sort();
}

// Whether a standard's text, in the given module, links the standard of a module and a name.
function textLinks(text, fromModule, [module, name]) {
  const target = fromModule === module ? `${name}${MARKDOWN}` : `../${module}/${name}${MARKDOWN}`;
  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\]\\(${escaped}(#[^)]*)?\\)`).test(text);
}

// The customized standards whose source links an adopted standard that their own text does not link.
function customizedLinking(chosen) {
  const found = [];
  for (const [module, standards] of Object.entries(config.modules)) {
    if (MODULE_SOURCE in standards) {
      continue;
    }
    for (const [name, state] of Object.entries(standards)) {
      const source = `${current}/${STANDARDS}/${module}/${name}${MARKDOWN}`;
      const target = join(folder, module, `${name}${MARKDOWN}`);
      if (state !== CUSTOMIZED || !existsSync(source) || !existsSync(target)) {
        continue;
      }
      const upstream = readFileSync(source, 'utf8');
      const own = readFileSync(target, 'utf8');
      for (const standard of chosen) {
        if (textLinks(upstream, module, standard) && !textLinks(own, module, standard)) {
          found.push([`${module}/${name}`, standard.join('/')]);
        }
      }
    }
  }
  return found;
}

// The versions that hold a page in a folder of the installed package, after one version and up to the installed one, oldest first.
function versionsIn(pages, after) {
  return (isFolder(`${current}/${pages}`) ? readdirSync(`${current}/${pages}`) : [])
    .map((file) => file.match(VERSION_PAGE)?.[1])
    .filter((version) => version !== undefined && compareVersions(version, after) > 0 && compareVersions(version, end) <= 0)
    .sort(compareVersions);
}

// The lines of the decisions that link a filing with coentrify, each with the answers of the versions after the one given.
// The decisions name the filing beside the package, as a link to the issue or as a short reference.
function exceptions(after) {
  const path = join(folder, DECISIONS);
  const answers = new Map();
  for (const version of versionsIn(CHANGELOG, after)) {
    for (const line of readFileSync(`${current}/${CHANGELOG}/${version}${MARKDOWN}`, 'utf8').split('\n').filter((row) => LIST_MARK.test(row))) {
      for (const number of new Set([...line.matchAll(ISSUE)].map(([, found]) => found))) {
        answers.set(number, [...(answers.get(number) ?? []), `${number}, answered in ${version}: ${line.replace(LIST_MARK, '')}`]);
      }
    }
  }
  const filed = new RegExp(`${basename(packageName)}(?:/issues/|#)(\\d+)\\b`, 'g');
  const linking = (existsSync(path) ? readFileSync(path, 'utf8').split('\n') : [])
    .map((line, index) => ({ at: `${path.replaceAll('\\', '/')}:${index + 1}`, line, numbers: [...new Set([...line.matchAll(filed)].map(([, number]) => number))] }))
    .filter(({ numbers }) => numbers.length > 0);
  const answered = linking.map((one) => ({ ...one, answers: one.numbers.flatMap((number) => answers.get(number) ?? []) })).filter((one) => one.answers.length > 0);
  return { answered, read: linking.length };
}

function printExceptions(answered, read) {
  console.log(`Exceptions that rest on a filing answered since, each tried again and dropped where its reason is gone: ${answered.length}, of ${read} lines in ${folder}/${DECISIONS} that link a filing`);
  for (const { at, line, answers } of answered) {
    const said = line.replace(LIST_MARK, '');
    console.log([`- ${at}, ${said.length > EXCERPT ? `${said.slice(0, EXCERPT)}...` : said}`, ...answers.map((answer) => `  ${answer}`)].join('\n'));
  }
}

// The titles of the standards and the checks the project runs customized, the way the decisions name them.
function customizedTitles() {
  const heading = (path) => (existsSync(path) ? readFileSync(path, 'utf8').match(TITLE)?.[1] : undefined);
  const inWords = (name) => name.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');
  const customizedIn = (states) => Object.keys(states).filter((name) => states[name] === CUSTOMIZED);
  return [
    ...Object.entries(config.modules).flatMap(([module, states]) => customizedIn(states).map((name) => heading(join(folder, module, `${name}${MARKDOWN}`)) ?? inWords(name))),
    ...customizedIn(config.checks ?? {}).map((name) => heading(`${current}/${SPECS}/${name}${MARKDOWN}`) ?? inWords(name)),
  ];
}

// Copies the standards in from the installed package, lists them as tracked, and adds their overview lines,
// a new module's line in the index and their budget entries. Returns what is left to add by hand.
function bringIn(chosen) {
  for (const [module, name] of chosen) {
    mkdirSync(join(folder, module), { recursive: true });
    writeFileSync(join(folder, module, `${name}${MARKDOWN}`), readFileSync(`${current}/${STANDARDS}/${module}/${name}${MARKDOWN}`, 'utf8'));
    config.modules[module] ??= {};
    config.modules[module][name] = TRACKED;
  }

  const byHand = [];
  const adoptedModules = [...new Set(chosen.map(([module]) => module))];
  for (const module of adoptedModules) {
    const target = join(folder, module, INDEX_PAGE);
    const source = `${current}/${STANDARDS}/${module}/${INDEX_PAGE}`;
    if (!existsSync(target)) {
      if (existsSync(source)) {
        writeFileSync(target, readFileSync(source, 'utf8'));
      } else {
        byHand.push(`the overview of ${module}`);
      }
      continue;
    }
    const lines = overview(current, module);
    for (const [, name] of chosen.filter(([other]) => other === module)) {
      const line = lines.get(name);
      const inserted = line === undefined ? null : insertLine(readFileSync(target, 'utf8'), OVERVIEW_LINE, [...lines.keys()], name, line);
      if (inserted === null) {
        byHand.push(`the overview line of ${module}/${name}`);
      } else {
        writeFileSync(target, inserted);
      }
    }
  }

  const index = join(folder, INDEX_PAGE);
  const indexLines = moduleLines(current);
  for (const module of adoptedModules) {
    const content = existsSync(index) ? readFileSync(index, 'utf8') : '';
    if (overviewLines(content, MODULE_LINE).has(module)) {
      continue;
    }
    const line = indexLines.get(module);
    const inserted = line === undefined ? null : insertLine(content, MODULE_LINE, [...indexLines.keys()], module, line);
    if (inserted === null) {
      byHand.push(`the index line of ${module}`);
    } else {
      writeFileSync(index, inserted);
    }
  }

  for (const module of adoptedModules) {
    const list = mergedBudget(module);
    if (list !== null) {
      writeFileSync(join(folder, module, BUDGET_LIST), list);
    }
  }
  return byHand;
}

const args = process.argv.slice(2);
const adopting = args[0] === ADOPT_FLAG;
const targets = adopting ? args.slice(1) : [];
const answeredOnly = args.length === 1 && args[0] === ANSWERED_FLAG;
if (adopting ? targets.length === 0 || targets.some((arg) => arg.startsWith('-')) : !answeredOnly && args.some((arg) => arg !== APPLY_FLAG)) {
  console.error(USAGE);
  throw new Exit(2);
}
const apply = args.includes(APPLY_FLAG);
const config = JSON.parse(readFileSync(FILE, 'utf8'));
const packageName = config.package ?? DEFAULT_PACKAGE;
const manifest = `${NODE_MODULES}/${packageName}/${PACKAGE_MANIFEST}`;
if (!existsSync(manifest)) {
  fail(`update: ${packageName} is not installed, raise it first: npm install --save-dev ${packageName}@latest`);
}
const start = config.version;
const end = JSON.parse(readFileSync(manifest, 'utf8')).version;
const current = `${NODE_MODULES}/${packageName}/${SOURCE_FOLDER}`;
const folder = config.folders[STANDARDS];
if (adopting) {
  adopt(targets);
  throw new Exit(0);
}
if (answeredOnly) {
  const { answered, read } = exceptions('0.0.0');
  const titles = customizedTitles();
  const standing = answered.filter(({ line }) => titles.some((name) => line.includes(name)));
  printExceptions(standing, read);
  const others = answered.filter((one) => !standing.includes(one));
  if (others.length) {
    console.log(`Answered too, in a line that names no standard and no check customized now: ${others.map(({ at }) => at).join(', ')}`);
  }
  throw new Exit(0);
}
if (compareVersions(end, start) <= 0) {
  console.log(`update: the project is at ${start}, and the installed ${packageName} ${end} is no newer. Raise it first: npm install --save-dev ${packageName}@latest`);
  throw new Exit(0);
}
if (compareVersions(start, FIRST_VERSION_ON_NPM) < 0) {
  fail(`update: the project is at ${start}, from before ${FIRST_VERSION_ON_NPM}. It sets coentrify up again, the way the onboarding says for an earlier coentrify.`);
}
const old = fetch(packageName, start);
const modules = new Map(
  Object.entries(config.modules)
    .filter(([, module]) => !(MODULE_SOURCE in module))
    .map(([name, module]) => [name, new Map(Object.entries(module).filter(([standard]) => standard !== MODULE_SOURCE))]),
);
const ownSource = Object.entries(config.modules)
  .filter(([, module]) => MODULE_SOURCE in module)
  .map(([name]) => name)
  .sort();

const changed = [];
const renamed = [];
const removed = [];
const added = [];
for (const row of changes(old, current, STANDARDS, '-M', '--name-status')) {
  const [status, ...paths] = row.split('\t');
  const oldStandard = standardOf(paths[0]);
  const newStandard = standardOf(paths[paths.length - 1]);
  if (status.startsWith('R') && oldStandard && newStandard) {
    renamed.push([oldStandard, newStandard]);
  } else if (status === 'M' && oldStandard) {
    changed.push(oldStandard);
  } else if (status === 'D' && oldStandard) {
    removed.push(oldStandard);
  } else if (status === 'A' && newStandard) {
    added.push(newStandard);
  }
}
for (const newStandard of [...added]) {
  const match = removed.find((gone) => gone[1] === newStandard[1]);
  if (match) {
    removed.splice(removed.indexOf(match), 1);
    added.splice(added.indexOf(newStandard), 1);
    renamed.push([match, newStandard]);
  }
}

const adopted = (module, name) => modules.get(module)?.get(name);
const replace = changed.filter(([module, name]) => adopted(module, name) === TRACKED);
const report = changed.filter(([module, name]) => ![undefined, null, TRACKED].includes(adopted(module, name)));
const moves = renamed.filter(([before]) => adopted(...before));
const gone = removed.filter((before) => adopted(...before));
// A new standard that a replaced tracked standard links to is one the project now rests on, such as a
// section moved into a standard of its own: it is adopted, never only suggested.
const linksTo = ([fromModule, fromName], standard) =>
  textLinks(readFileSync(`${current}/${STANDARDS}/${fromModule}/${fromName}${MARKDOWN}`, 'utf8'), fromModule, standard);
const newcomers = added.filter(([module]) => modules.has(module));
const packageModules = moduleLines(current);
const freshModules = [...new Set(added.map(([module]) => module))]
  .filter((module) => !(module in config.modules) && !isFolder(`${old}/${STANDARDS}/${module}`))
  .sort();

// The new standards of the modules the project left out, by module, so an update names each of them somewhere.
const freshElsewhere = Object.entries(Object.groupBy(added, ([module]) => module))
  .filter(([module]) => !(module in config.modules) && !freshModules.includes(module))
  .sort(([one], [other]) => one.localeCompare(other));

const lineReplace = [];
const lineReport = [];
for (const module of [...modules.keys()].sort()) {
  const [before, after] = [overview(old, module), overview(current, module)];
  for (const [name, line] of after) {
    if (before.has(name) && before.get(name) !== line && adopted(module, name)) {
      (adopted(module, name) === TRACKED ? lineReplace : lineReport).push([module, name, line]);
    }
  }
}
const budgets = [...modules.keys()]
  .sort()
  .map((module) => [module, mergedBudget(module)])
  .filter(([, list]) => list !== null);
const checks = config.checks ?? {};
const runsTracked = (spec) => checks[spec.slice(SPECS.length + 1, -MARKDOWN.length)] === TRACKED;
const specRows = changes(old, current, SPECS, '--name-status').map((row) => row.split('\t'));
const specs = specRows.filter(([status]) => status !== 'D').map(([, path]) => path).filter((spec) => !runsTracked(spec));
const removedSpecs = specRows.filter(([status]) => status === 'D').map(([, path]) => path);
const changedScripts = new Set(changes(old, current, BASE_SCRIPTS, '--name-only'));
const ownChecks = Object.keys(checks)
  .filter((name) => checks[name] === CUSTOMIZED)
  .map((name) => `${BASE_SCRIPTS}/${name}${SCRIPT}`)
  .filter((script) => changedScripts.has(script));
const diff = (path) => `git diff --no-index ${old}/${path} ${current}/${path}`;

// An ordinary call per gate that holds up everybody's work when it refuses wrongly, with the gate's own arguments, for the
// folder the gate is asked in.
const docs = config.folders?.docs ?? 'docs';
const bash = (command) => ({ input: { tool_name: 'Bash', tool_input: { command } } });
const edit = (root, path) => ({ input: { tool_name: 'Write', tool_input: { file_path: join(root, path), content: '' } } });
const ORDINARY = {
  'brief-check': () => ({ input: { tool_name: 'Agent', tool_input: { description: 'scout', prompt: `Read ${docs}/notes.md.` } } }),
  'commit-gate': () => bash('npm test && git commit -m "docs: a line"'),
  'conductor-gate': (root) => edit(root, `${docs}/notes.md`),
  'memory-gate': (root) => edit(root, `${docs}/notes.md`),
  'ready-work-gate': () => {
    const first = inLine(`${docs}/development`, config)[0]?.name;
    return first && { args: ['hook'], input: { tool_name: 'Agent', tool_input: { description: 'builder', prompt: `Build ${first}. Start with git branch -m ${first.toLowerCase()}.` } } };
  },
  'wait-gate': () => bash('git status'),
};

// The base scripts a check runs, its own first and then each one it imports, by name.
const scriptOf = (name) => `${BASE_SCRIPTS}/${name}${SCRIPT}`;
function scriptsOf(name, seen = new Set()) {
  if (!seen.has(name) && existsSync(`${current}/${scriptOf(name)}`)) {
    seen.add(name);
    [...readFileSync(`${current}/${scriptOf(name)}`, 'utf8').matchAll(IMPORTED)].forEach(([, other]) => scriptsOf(other, seen));
  }
  return seen;
}
const changedOf = (name) => [...scriptsOf(name)].filter((script) => changedScripts.has(scriptOf(script)));

// Each changed base script with the tracked checks that run it, so a shared one stands once.
const trackedChanges = new Map();
for (const name of Object.keys(checks).filter((check) => checks[check] === TRACKED).toSorted()) {
  changedOf(name).forEach((script) => trackedChanges.set(script, [...(trackedChanges.get(script) ?? []), name]));
}
const readBy = (script, names) => (names.includes(script) ? '' : `, read by ${names.join(', ')}`);

// A scratch copy of the project without the right reasons for a refusal: no branch but the trunk and the one checked
// out, so none waits to land, no worktree of a builder, and a slot for every builder. The copy shares the project's
// history and holds its pages, the ones not committed yet included, while large files such as videos and installed packages stay out.
function scratchCopy() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'coentrify-gate-')));
  const inCopy = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' }).status === 0;
  if (!inCopy('clone', '-q', '--shared', '--no-checkout', process.cwd(), '.')) {
    rmSync(root, { recursive: true, force: true });
    return undefined;
  }
  inCopy('reset', '-q');
  const trunk = config.trunk ?? 'main';
  if (!inCopy('show-ref', '--verify', '--quiet', `refs/heads/${trunk}`)) {
    inCopy('branch', '-q', '--no-track', trunk, `origin/${trunk}`);
  }
  if (isFolder(docs)) {
    cpSync(docs, join(root, docs), { recursive: true, filter: (path) => (isFolder(path) ? basename(path) !== NODE_MODULES : TEXT_PAGE.test(path)) });
  }
  writeFileSync(join(root, FILE), JSON.stringify({ ...config, builders: Number.MAX_SAFE_INTEGER }));
  return root;
}

// What a gate says to a call in a folder, with the folder's own path left out.
function askGate(name, call, root) {
  const script = join(process.cwd(), `${current}/${BASE_SCRIPTS}/${name}${SCRIPT}`);
  const { status, stderr } = spawnSync(process.execPath, [script, ...(call.args ?? [])], { cwd: root, input: JSON.stringify(call.input), encoding: 'utf8' });
  return { status, reason: stderr.replaceAll(root, '.').trim() };
}

// What a gate that refused says once the right reasons are gone, since a wrong one can stand behind a right one.
function askAgain(name, call, first) {
  const root = scratchCopy();
  if (!root) {
    return 'No scratch copy of the project could be made, so nothing is known of what stands behind this reason.';
  }
  const asked = "Asked again in a scratch copy with no branch that waits and every builder's slot free, the gate";
  try {
    const second = askGate(name, ORDINARY[name](root) ?? call, root);
    if (second.status === 0) {
      return `${asked} lets the call through, so this reason alone holds it.`;
    }
    return second.reason === first.reason ? `${asked} refuses for the same reason.` : `${asked} refuses for another reason, which has to hold as well:\n${second.reason}`;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

// What a changed gate says to its ordinary call.
function tryGate(name) {
  const root = process.cwd();
  const call = ORDINARY[name](root);
  if (!call) {
    return 'no work stands in line to try it on, so try it at the next launch';
  }
  const first = askGate(name, call, root);
  if (first.status === 0) {
    return 'lets an ordinary call through';
  }
  const verdict = first.status === REFUSED ? 'refuses' : `ends with ${first.status} on`;
  return `${verdict} an ordinary call, ${JSON.stringify(call.input.tool_input)}:\n${first.reason}\n${askAgain(name, call, first)}`;
}
const gates = Object.keys(ORDINARY).filter((name) => checks[name] === TRACKED && changedOf(name).length > 0);

// The migrations of the versions after the project's, up to the installed one, oldest first, with their lines.
const migrations = versionsIn(MIGRATIONS, start).map((version) => [version, readFileSync(`${current}/${MIGRATIONS}/${version}${MARKDOWN}`, 'utf8').split('\n').filter((line) => line.startsWith('- '))]);

// A new standard a migration asks every project for is required too, since the project's own setup now names it.
const asked = migrations.flatMap(([, lines]) => lines).filter((line) => line.startsWith(EVERY_PROJECT));
const titleOf = ([module, name]) => title(current, `${STANDARDS}/${module}/${name}${MARKDOWN}`);
const isPartOf = (part, whole) => part[0] === whole[0] && titleOf(part).startsWith(`${titleOf(whole)}: `);
// The whole a new part was split off, where that whole stood in the project's version already and the project left it out.
// Its links rested on the whole, which the unlink script takes out, so such a part is offered and never required.
const inBoth = (module, name) => [old, current].every((source) => existsSync(`${source}/${STANDARDS}/${module}/${name}${MARKDOWN}`));
function wholeLeftOut(part) {
  const [module] = part;
  const wholes = [...overview(current, module).keys()].filter((name) => existsSync(`${current}/${STANDARDS}/${module}/${name}${MARKDOWN}`)).map((name) => [module, name]).filter((whole) => isPartOf(part, whole));
  const closest = wholes.toSorted((one, other) => titleOf(other).length - titleOf(one).length)[0];
  return closest !== undefined && inBoth(...closest) && !adopted(...closest) ? closest : undefined;
}
const restedOn = newcomers.filter(
  (standard) => asked.some((line) => line.includes(`/${STANDARDS}/${standard.join('/')}${MARKDOWN}`)) || (replace.some((from) => linksTo(from, standard)) && wholeLeftOut(standard) === undefined),
);
// A required standard brings its part pages, since it leaves to them what it does not say itself.
const required = newcomers.filter((standard) => restedOn.includes(standard) || restedOn.some((whole) => isPartOf(standard, whole)));
const fresh = newcomers.filter((standard) => !required.includes(standard));

// The standards the migrations link that the project holds in no form and --apply does not adopt, each with who its
// lines are for. A line for one kind of project is applied by whoever reads it, so the standard is named for every project.
const linked = new Map();
for (const line of migrations.flatMap(([, lines]) => lines)) {
  for (const [, module, name] of line.matchAll(LINKED_STANDARD)) {
    const path = `${module}/${name}`;
    const isHeld = adopted(module, name) || ownSource.includes(module) || required.some((standard) => standard.join('/') === path);
    if (!isHeld && `${name}${MARKDOWN}` !== INDEX_PAGE && existsSync(`${current}/${STANDARDS}/${path}${MARKDOWN}`)) {
      linked.set(path, (linked.get(path) ?? new Set()).add(line.match(AUDIENCE)?.[1] ?? 'the project'));
    }
  }
}

console.log(`# Update from ${start} to ${end}\n`);
console.log(`Migrations, what the project changes in its own setup, a later line holding over an earlier one: ${migrations.length}`);
for (const [version, lines] of migrations) {
  console.log([`To ${version}, ${MIGRATIONS}/${version}${MARKDOWN}:`, ...lines].join('\n'));
}
console.log('');
const { answered, read } = exceptions(start);
printExceptions(answered, read);
console.log(`\nReplace, tracked and changed: ${replace.length}`);
for (const [module, name] of replace) {
  console.log(`- ${module}/${name}`);
}
console.log(`\nShow the director, customized and changed: ${report.length}`);
for (const [module, name] of report) {
  console.log(`- ${module}/${name}: ${diff(`${STANDARDS}/${module}/${name}.md`)}`);
}
console.log(`\nRenamed or moved at the source: ${moves.length}`);
for (const [[oldModule, oldName], [newModule, newName]] of moves) {
  console.log(`- ${oldModule}/${oldName} is now ${newModule}/${newName}, ${title(current, `${STANDARDS}/${newModule}/${newName}.md`)}`);
}
console.log(`\nRemoved at the source: ${gone.length}`);
for (const [module, name] of gone) {
  console.log(`- ${module}/${name}`);
}
console.log(`\nNew and required, a replaced tracked standard rests on it or a migration asks every project for it, adopted with --apply: ${required.length}`);
for (const [module, name] of required) {
  console.log(`- ${module}/${name}, ${title(current, `${STANDARDS}/${module}/${name}.md`)}`);
}
console.log(`\nLinked by a migration and not adopted, adopt it once the update is committed where its line is for the project: ${linked.size}`);
for (const [path, audiences] of linked) {
  console.log(`- ${path}, ${titleOf(path.split('/'))}, for: ${[...audiences].join('. ')}\n  node ${current}/${BASE_SCRIPTS}/coentrify-update${SCRIPT} ${ADOPT_FLAG} ${path}`);
}
console.log(`\nNew in an adopted module, worth considering: ${fresh.length}`);
for (const standard of fresh) {
  const whole = wholeLeftOut(standard);
  console.log(`- ${standard.join('/')}, ${titleOf(standard)}${whole ? `, a part of ${titleOf(whole)}, which the project left out` : ''}`);
}
console.log(`\nNew in a module the project did not adopt, worth considering where the decisions leave room for it: ${freshElsewhere.length}`);
for (const [module, standards] of freshElsewhere) {
  console.log(`- ${module}: ${standards.map(([, name]) => name).join(', ')}`);
}
console.log(`\nNew modules, worth considering: ${freshModules.length}`);
for (const module of freshModules) {
  const about = (packageModules.get(module) ?? '').replace(MODULE_ABOUT, '');
  const own = isFolder(join(folder, module)) ? ', the same name as a module of the project\'s own' : '';
  console.log(`- ${module}${about ? `, ${about}` : ''}${own}`);
}
console.log(`\nOverview lines, tracked and changed: ${lineReplace.length}`);
for (const [module, name] of lineReplace) {
  console.log(`- ${module}/${name}`);
}
console.log(`\nOverview lines to show the director, customized and changed: ${lineReport.length}`);
for (const [module, name] of lineReport) {
  console.log(`- ${module}/${name}: ${diff(`${STANDARDS}/${module}/${INDEX_PAGE}`)}`);
}
console.log(`\nBudget lists, the entries of tracked standards changed: ${budgets.length}`);
for (const [module] of budgets) {
  console.log(`- ${module}/${BUDGET_LIST}`);
}
console.log(`\nSpecs that changed, rebuild what the project built from them: ${specs.length}`);
for (const spec of specs) {
  console.log(`- ${spec}: ${diff(spec)}`);
}
console.log(`\nSpecs removed, remove what the project built from them: ${removedSpecs.length}`);
for (const spec of removedSpecs) {
  console.log(`- ${spec}`);
}
console.log(`\nBase scripts that changed, for a check the project runs customized: ${ownChecks.length}`);
for (const script of ownChecks) {
  console.log(`- ${script}: ${diff(script)}`);
}
console.log(`\nBase scripts that changed, for a check the project runs tracked, each running from the next commit on: ${trackedChanges.size}`);
for (const [script, names] of [...trackedChanges].toSorted(([one], [other]) => one.localeCompare(other))) {
  console.log(`- ${script}${readBy(script, names)}: ${diff(scriptOf(script))}`);
}
console.log(`\nGates that changed, each tried on an ordinary call that has to pass: ${gates.length}`);
for (const name of gates) {
  console.log(`- ${name} ${tryGate(name)}`);
}
if (ownSource.length) {
  console.log(`\nModules with a source of their own, left out: ${ownSource.join(', ')}`);
}

if (apply) {
  for (const [module, name] of replace) {
    writeFileSync(join(folder, module, `${name}.md`), readFileSync(`${current}/${STANDARDS}/${module}/${name}.md`, 'utf8'));
  }
  const missing = [];
  for (const [module, name, line] of lineReplace) {
    const target = join(folder, module, INDEX_PAGE);
    const content = existsSync(target) ? readFileSync(target, 'utf8') : '';
    const present = overviewLines(content).get(name);
    if (present === undefined) {
      missing.push(`${module}/${name}`);
      continue;
    }
    writeFileSync(target, content.replace(present, () => line));
  }
  for (const [module, list] of budgets) {
    writeFileSync(join(folder, module, BUDGET_LIST), list);
  }
  // A required standard is adopted with the update, so the update's commit holds every page its links need.
  const clashing = required.filter(([module, name]) => existsSync(join(folder, module, `${name}${MARKDOWN}`)));
  const adoptedNow = required.filter((standard) => !clashing.includes(standard));
  const byHand = bringIn(adoptedNow);
  config.version = end;
  writeFileSync(FILE, `${JSON.stringify(config, null, 2)}\n`);
  console.log(
    `\nReplaced ${replace.length} standards, ${lineReplace.length - missing.length} overview lines and ${budgets.length} budget lists, and wrote ${end} to ${FILE}.`,
  );
  for (const standard of missing) {
    console.log(`- The overview line of ${standard} was not found, update it by hand.`);
  }
  if (adoptedNow.length) {
    console.log(`Adopted ${adoptedNow.length} new standard${adoptedNow.length === 1 ? '' : 's'} a replaced tracked standard rests on: ${adoptedNow.map(([module, name]) => `${module}/${name}`).join(', ')}`);
  }
  for (const [module, name] of clashing) {
    console.log(`- ${module}/${name} shares its name with a standard of the project's own, so it was not adopted. Show the director.`);
  }
  for (const item of byHand) {
    console.log(`- Add ${item} by hand.`);
  }
  console.log('Run the unlink script next.');
  console.log('Then suggest the new standards and modules worth adopting, and adopt the ones the director accepts with --adopt.');
}
