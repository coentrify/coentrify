#!/usr/bin/env node
// Checks a game's asset layers: the style, the blueprint of every type, and the page of every asset.
//
// usage: check-assets.mjs [assets folder] [design folder]
//
// Run from the root of the project. The design folder defaults to docs/design and holds style.md, traits.md
// for the game's own traits, if it has any, and the design of every asset type: a folder per type with
// overview.md, which lists the type's assets under ## Entries, blueprint.md with its ## Blueprint, and a
// page per part or base the type's assets share. A simple type keeps a single page, <type>.md, with its
// ## Blueprint and its ## Entries. The assets folder defaults to docs/assets and holds a folder per type
// with a page per asset, and nothing else. The traits come from Asset Traits in the installed package,
// beside the game's own.
//
// It fails when the style leaves a field empty, when a type with assets has no blueprint, when a blueprint
// does not link the style, leaves a field empty or names a meta spec point after one of its own lines, when
// a page in a type's assets folder is not listed under its ## Entries, and when an asset's page leaves a
// field empty, its sheet included, which is none for an asset without a shape, or names a trait that does
// not exist, or misses a state that one of its traits needs. A blueprint answers a point in its own list,
// above its first subsection, so a line in a subsection is never an answer. An asset answers every point of
// its blueprint's meta spec that the blueprint does not answer itself, a none with its reason, and an asset
// with a sheet leaves no point open. A sheet answered none, with or without its reason, is no sheet. A
// Brand or Maker answer links an existing brand entry, relative to the page or from the root of the docs
// with a leading slash, with or without .md. A folder under the assets that git ignores, such as the
// unused folder beside the images, is no asset type.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = 'usage: check-assets.mjs [assets folder] [design folder]';
const DEFAULT_ASSETS = 'docs/assets';
const DEFAULT_DESIGN = 'docs/design';
const CATALOG = fileURLToPath(new URL('../../standards/gamedev/asset-traits.md', import.meta.url));
const STYLE = 'style.md';
const OWN_TRAITS = 'traits.md';
const OVERVIEW = 'overview.md';
const BLUEPRINT_PAGE = 'blueprint.md';
const UNUSED = 'unused';
const MARKDOWN = '.md';
const ROOT_MARK = '/';
const BLUEPRINT = 'Blueprint';
const ENTRIES = 'Entries';
const STYLE_FIELDS = ['Realism', 'Detail', 'Palette', 'Materials', 'Light', 'References'];
const BLUEPRINT_FIELDS = ['Style', 'Scale', 'Materials', 'Decoration', 'Reference set', 'Meta spec'];
const META_SPEC = 'meta spec';
const ENTRY_FIELDS = ['For', 'Traits', 'Look', 'Where', 'States', 'Sheet', 'Files'];
const HEADING = /^## (.+)$/;
const ANY_HEADING = /^##+ /;
const SUBSECTION = /^### /;
const FIELD = /^- ([^:]+): ?(.*)$/;
const NEEDS = /^Needs: (.+?)\.?$/;
const NAMES = /, | and /;
const NONE = /^none\.?$/i;
const OPEN = /^open\.?$/i;
const BARE_NONE = /^none\.?$/i;
const BRAND_POINTS = ['brand', 'maker'];
const LINK = /\]\(([^)\s#]+)(#[^)]*)?\)/;
const NONE_WITH_REASON = /^none\b/i;

// The sections of a page by their heading, each with its lines.
function sections(path) {
  const result = new Map();
  let lines = null;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const heading = line.match(HEADING);
    if (heading) {
      lines = [];
      result.set(heading[1], lines);
    } else if (lines) {
      lines.push(line);
    }
  }
  return result;
}

// The fields of a section or a page, by their label.
function fields(lines) {
  const result = new Map();
  for (const line of lines) {
    const match = line.match(FIELD);
    if (match) {
      result.set(match[1].toLowerCase(), match[2].trim());
    }
  }
  return result;
}

function names(value) {
  return value.replace(/\.$/, '').split(NAMES).map((name) => name.trim()).filter(Boolean);
}

// Every trait in a catalog page, by name, with the states it needs.
function traitsOf(path) {
  const traits = new Map();
  for (const [heading, lines] of sections(path)) {
    const needs = lines.map((line) => line.match(NEEDS)).find(Boolean);
    if (needs) {
      traits.set(heading, names(needs[1]));
    }
  }
  return traits;
}

function missing(found, labels) {
  return labels.filter((label) => !found.get(label.toLowerCase()));
}

// The lines of a section up to its first subsection: a blueprint's own list.
function ownList(lines) {
  const end = lines.findIndex((line) => SUBSECTION.test(line));
  return end === -1 ? lines : lines.slice(0, end);
}

// The lines a page opens with, up to its first section: an asset's fields.
function opening(path) {
  const lines = readFileSync(path, 'utf8').split('\n');
  const end = lines.findIndex((line) => ANY_HEADING.test(line));
  return end === -1 ? lines : lines.slice(0, end);
}

// A link's file on disk, the way the wiki resolves it: from the root of the docs with a leading slash,
// beside the page otherwise, and with or without .md.
function resolved(target, page, docs) {
  const path = target.startsWith(ROOT_MARK) ? join(docs, target) : join(dirname(page), target);
  return [path, `${path}${MARKDOWN}`].find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
}

// The pages a section of an overview links, as files on disk, with the links that lead nowhere.
function linked(lines, page, docs) {
  const found = [];
  const dead = [];
  for (const line of lines) {
    const link = line.match(LINK);
    if (link) {
      const path = resolved(link[1], page, docs);
      (path ? found : dead).push(path ?? link[1]);
    }
  }
  return { found, dead };
}

// A folder git ignores, or the unused folder beside the images, which holds no asset type.
function ignored(path) {
  return basename(path) === UNUSED || spawnSync('git', ['check-ignore', '-q', path]).status === 0;
}

function folders(path) {
  return existsSync(path)
    ? readdirSync(path, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !ignored(join(path, entry.name)))
        .map((entry) => entry.name)
    : [];
}

const args = process.argv.slice(2);
if (args.length > 2 || args.some((arg) => arg.startsWith('-'))) {
  console.error(USAGE);
  process.exit(2);
}
const assets = args[0] ?? DEFAULT_ASSETS;
const design = args[1] ?? DEFAULT_DESIGN;
const docs = dirname(assets);
const stylePath = join(design, STYLE);
// A simple type's single page: one in the design folder that holds a blueprint.
const simple = existsSync(design)
  ? readdirSync(design)
      .filter((file) => file.endsWith(MARKDOWN) && ![STYLE, OWN_TRAITS].includes(file))
      .filter((file) => sections(join(design, file)).has(BLUEPRINT))
      .map((file) => basename(file, MARKDOWN))
  : [];
const types = [...new Set([...folders(design), ...simple, ...folders(assets)])].sort();
if (types.length === 0 && !existsSync(stylePath)) {
  console.log(`assets: ${assets} and ${design} hold no assets yet.`);
  process.exit(0);
}

const problems = [];
if (existsSync(stylePath)) {
  const empty = missing(fields(readFileSync(stylePath, 'utf8').split('\n')), STYLE_FIELDS);
  if (empty.length) {
    problems.push(`${stylePath}: no ${empty.join(', ')}`);
  }
} else {
  problems.push(`${stylePath}: missing, the style every blueprint takes`);
}

const traits = traitsOf(CATALOG);
const ownTraits = join(design, OWN_TRAITS);
if (existsSync(ownTraits)) {
  for (const [name, needs] of traitsOf(ownTraits)) {
    traits.set(name, needs);
  }
}

let blueprints = 0;
let count = 0;
for (const type of types) {
  const folder = join(design, type);
  const single = join(design, `${type}${MARKDOWN}`);
  const inFolder = existsSync(folder) && statSync(folder).isDirectory();
  const blueprintPath = inFolder ? join(folder, BLUEPRINT_PAGE) : single;
  const listPath = inFolder ? join(folder, OVERVIEW) : single;
  const assetFolder = join(assets, type);
  const pages = existsSync(assetFolder) ? readdirSync(assetFolder).filter((file) => file.endsWith(MARKDOWN)) : [];

  // The points every asset of the type answers: its meta spec, less what its blueprint answers itself.
  let points = [];
  const blueprintLines = existsSync(blueprintPath) ? sections(blueprintPath).get(BLUEPRINT) : undefined;
  if (!blueprintLines) {
    problems.push(`${blueprintPath}: no ## ${BLUEPRINT}. A type's blueprint stands in its design, in ${join(folder, BLUEPRINT_PAGE)}, or in ${single} for a simple type`);
  } else {
    blueprints += 1;
    const blueprint = fields(ownList(blueprintLines));
    const empty = missing(blueprint, BLUEPRINT_FIELDS);
    if (empty.length) {
      problems.push(`${blueprintPath}, ${BLUEPRINT}: no ${empty.join(', ')}`);
    }
    if (blueprint.get('style') && !blueprint.get('style').includes(STYLE)) {
      problems.push(`${blueprintPath}, ${BLUEPRINT}: the style line does not link ${STYLE}`);
    }
    const all = names(blueprint.get(META_SPEC) ?? '');
    const lines = BLUEPRINT_FIELDS.map((label) => label.toLowerCase());
    const clashing = all.filter((point) => lines.includes(point.toLowerCase()));
    if (clashing.length) {
      problems.push(`${blueprintPath}, ${BLUEPRINT}: the meta spec names ${clashing.join(', ')}, a line of the blueprint itself. Give the point another name`);
    }
    for (const point of all.filter((point) => BARE_NONE.test(blueprint.get(point.toLowerCase()) ?? ''))) {
      problems.push(`${blueprintPath}, ${BLUEPRINT}: ${point} is none with no reason. Write it as none - and the reason`);
    }
    points = all.filter((point) => clashing.includes(point) || !blueprint.get(point.toLowerCase()));
  }

  const list = existsSync(listPath) ? sections(listPath) : new Map();
  if (!list.has(ENTRIES)) {
    if (pages.length || inFolder) {
      problems.push(`${listPath}: no ## ${ENTRIES}, the list of the type's assets`);
    }
  }
  const entries = linked(list.get(ENTRIES) ?? [], listPath, docs);
  for (const target of entries.dead) {
    problems.push(`${listPath}: links ${target}, which is no page`);
  }
  for (const file of pages) {
    if (!entries.found.includes(join(assetFolder, file))) {
      problems.push(`${join(assetFolder, file)}: not listed in ${listPath}, under ## ${ENTRIES}. A type's assets folder holds a page per asset, and nothing else`);
    }
  }
  for (const path of entries.found) {
    count += 1;
    const entry = fields(opening(path));
    const empty = missing(entry, ENTRY_FIELDS);
    if (empty.length) {
      problems.push(`${path}: no ${empty.join(', ')}`);
    }
    const unanswered = missing(entry, points);
    if (unanswered.length) {
      problems.push(`${path}: the meta spec's ${unanswered.join(', ')} unanswered. Answer each, none or open while undecided`);
    }
    const bare = points.filter((point) => BARE_NONE.test(entry.get(point.toLowerCase()) ?? ''));
    if (bare.length) {
      problems.push(`${path}: ${bare.join(', ')} none with no reason. Write each as none - and the reason`);
    }
    for (const point of BRAND_POINTS) {
      const answer = entry.get(point) ?? '';
      if (!answer || NONE_WITH_REASON.test(answer) || OPEN.test(answer)) {
        continue;
      }
      const link = answer.match(LINK);
      if (!link || !resolved(link[1], path, docs)) {
        problems.push(`${path}: its ${point} names no brand entry. Link the brand's entry in the content`);
      }
    }
    const sheet = entry.get('sheet') ?? '';
    const open = points.filter((point) => OPEN.test(entry.get(point.toLowerCase()) ?? ''));
    if (sheet && !NONE_WITH_REASON.test(sheet) && open.length) {
      problems.push(`${path}: has a sheet, and leaves ${open.join(', ')} open. A spec answers its meta spec before its sheet is drawn`);
    }
    const named = NONE.test(entry.get('traits') ?? '') ? [] : names(entry.get('traits') ?? '');
    const states = names(entry.get('states') ?? '').map((state) => state.toLowerCase());
    for (const trait of named) {
      if (!traits.has(trait)) {
        problems.push(`${path}: no trait ${trait}. The traits: ${[...traits.keys()].join(', ')}`);
        continue;
      }
      const lacking = traits.get(trait).filter((need) => !states.includes(need.toLowerCase()));
      if (lacking.length) {
        problems.push(`${path}: ${trait} needs the state ${lacking.join(', ')}`);
      }
    }
  }
}

if (problems.length) {
  console.error(`assets: ${problems.length} problem${problems.length === 1 ? '' : 's'}\n${problems.map((problem) => `- ${problem}`).join('\n')}`);
  process.exit(1);
}
console.log(`assets: the style, ${blueprints} blueprints and ${count} assets in ${design} and ${assets} hold.`);
