#!/usr/bin/env node
// Checks a game's asset layers: the style, the blueprint and config of every type and kind, and the page
// of every model.
//
// usage: check-assets.mjs [design folder]
//
// Run from the root of the project. The design folder defaults to docs/design and holds style.md, traits.md
// for the game's own traits, if it has any, and the design of every asset type: a folder per type with
// overview.md, which lists its kinds under ## Kinds and its models under ## Models, blueprint.md with its
// ## Blueprint, config.md with its ## Config, models/ with a page per model, and a page per part or base its
// models share. A family nests its kinds as folders of the same shape, and a kind with no choices of its own
// has no config.md. The traits come from Asset Traits in the installed package, beside the game's own.
//
// It fails when the style leaves a field empty, when a level has no blueprint, when a type's top blueprint
// does not link the style or leaves a line empty, when a kind's blueprint does not link its family's
// blueprint, when a type has no config, when a config point is named after a blueprint line, when a kind or a
// model is not listed in its level's overview, and when a model's page has no ## Config, names a trait that
// does not exist, misses a state that one of its traits needs, or shows more captures than its set names.
// Traits and states add up the chain, from each blueprint and the model's own answers, a line read up to a
// note after a dash, and a model's traits are named somewhere on it, none included. The nearest
// blueprint that names a set of captures holds it. A picture shown twice counts once. A blueprint answers a point of a config on its chain in its own list,
// above its first subsection, so a line in a subsection is never an answer. A model answers every point of
// every config up its chain that no blueprint on the chain answers, under its ## Config, a none with its
// reason. A Brand or Maker answer links an existing brand entry, relative to the page or from the root of the docs with a
// leading slash, with or without .md. A folder git ignores, such as the unused folder beside the images, is
// no type and no kind.
//
// The shape before 0.4.9 fails with the move that fixes it: a single page per simple type, a blueprint with
// a meta spec, an overview with ## Entries, asset pages in docs/assets/<type>/, and a model's page that
// opens with fields.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = 'usage: check-assets.mjs [design folder]';
const DEFAULT_DESIGN = 'docs/design';
const CATALOG = fileURLToPath(new URL('../../standards/gamedev/asset-traits.md', import.meta.url));
const STYLE = 'style.md';
const OWN_TRAITS = 'traits.md';
const OVERVIEW = 'overview.md';
const BLUEPRINT_PAGE = 'blueprint.md';
const CONFIG_PAGE = 'config.md';
const MODELS_FOLDER = 'models';
const OLD_ASSETS_FOLDER = 'assets';
const UNUSED = 'unused';
const MARKDOWN = '.md';
const ROOT_MARK = '/';
const BLUEPRINT = 'Blueprint';
const CONFIG = 'Config';
const KINDS = 'Kinds';
const MODELS = 'Models';
const OLD_ENTRIES = 'Entries';
const OLD_META_SPEC = 'meta spec';
const STYLE_FIELDS = ['Realism', 'Detail', 'Palette', 'Materials', 'Light', 'References'];
const TOP_FIELDS = ['Style', 'Scale', 'Materials', 'Decoration', 'Reference set', 'Captures'];
const FAMILY = 'Family';
const BLUEPRINT_LINES = [FAMILY, ...TOP_FIELDS].map((label) => label.toLowerCase());
const OLD_MODEL_FIELDS = ['for', 'look', 'where', 'sheet', 'files'];
const IMAGE = /!\[[^\]]*\]\(([^)\s]+)|<img[^>]*\ssrc="([^"]+)"/g;
const HEADING = /^## (.+)$/;
const ANY_HEADING = /^##+ /;
const SUBSECTION = /^### /;
const FIELD = /^- ([^:]+): ?(.*)$/;
const POINT = /^- (.+)$/;
const POINT_NAME_END = / - |:/;
const NEEDS = /^Needs: (.+?)\.?$/;
const NAMES = /, | and /;
const OPEN = /^open\.?$/i;
const BARE_NONE = /^none\.?$/i;
const BRAND_POINTS = ['brand', 'maker'];
const LINK = /\]\(([^)\s#]+)(#[^)]*)?\)/;
const NONE_WITH_REASON = /^none\b/i;
const NOTE = ' - ';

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

// The points of a config, a line each, its name before a dash or a colon.
function points(lines) {
  return lines
    .map((line) => line.match(POINT))
    .filter(Boolean)
    .map((match) => match[1].split(POINT_NAME_END)[0].trim().replace(/\.$/, ''))
    .filter(Boolean);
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

// The names a line lists, read up to a note after a dash, none for a none or an open answer.
function listed(value) {
  return !value || NONE_WITH_REASON.test(value) || OPEN.test(value) ? [] : names(value.split(NOTE)[0]);
}

function missing(found, labels) {
  return labels.filter((label) => !found.get(label.toLowerCase()));
}

// The lines of a section up to its first subsection: a blueprint's own list.
function ownList(lines) {
  const end = lines.findIndex((line) => SUBSECTION.test(line));
  return end === -1 ? lines : lines.slice(0, end);
}

// The lines a page opens with, up to its first section: a model's fields.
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

// A folder git ignores, or the unused folder beside the images, which holds no type and no kind.
function ignored(path) {
  return basename(path) === UNUSED || spawnSync('git', ['check-ignore', '-q', path]).status === 0;
}

function folders(path) {
  return existsSync(path)
    ? readdirSync(path, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !ignored(join(path, entry.name)))
        .map((entry) => entry.name)
        .sort()
    : [];
}

function pagesIn(path) {
  return existsSync(path) && statSync(path).isDirectory()
    ? readdirSync(path).filter((file) => file.endsWith(MARKDOWN)).sort()
    : [];
}

const args = process.argv.slice(2);
if (args.length > 1 || args.some((arg) => arg.startsWith('-'))) {
  const moved = args.length === 2 ? '. The assets folder is gone: a model\'s page stands in its kind\'s design (Asset List Template)' : '';
  console.error(`${USAGE}${moved}`);
  process.exit(2);
}
const design = args[0] ?? DEFAULT_DESIGN;
const docs = dirname(design);
const oldAssets = join(docs, OLD_ASSETS_FOLDER);
const stylePath = join(design, STYLE);
const types = folders(design);
// A simple type's single page from before 0.4.9: one in the design folder that holds a blueprint.
const singles = pagesIn(design)
  .filter((file) => ![STYLE, OWN_TRAITS].includes(file))
  .filter((file) => sections(join(design, file)).has(BLUEPRINT));
const oldPages = folders(oldAssets).flatMap((type) => pagesIn(join(oldAssets, type)).map((file) => join(oldAssets, type, file)));
if (types.length === 0 && singles.length === 0 && oldPages.length === 0 && !existsSync(stylePath)) {
  console.log(`assets: ${design} holds no assets yet.`);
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

for (const file of singles) {
  const type = basename(file, MARKDOWN);
  problems.push(`${join(design, file)}: a type is a folder. Move it to ${join(design, type)}/ with ${OVERVIEW}, ${BLUEPRINT_PAGE} and ${CONFIG_PAGE}, and its models to ${join(design, type, MODELS_FOLDER)}/`);
}
for (const path of oldPages) {
  const type = basename(dirname(path));
  problems.push(`${path}: a model's page stands in its kind's design. Move it to ${join(design, type, MODELS_FOLDER)}/ or the models folder of its kind, and list it under ## ${MODELS} in that level's ${OVERVIEW}`);
}

const traits = traitsOf(CATALOG);
const ownTraits = join(design, OWN_TRAITS);
if (existsSync(ownTraits)) {
  for (const [name, needs] of traitsOf(ownTraits)) {
    traits.set(name, needs);
  }
}

let blueprints = 0;
let models = 0;

// A level of a type, a type itself or a kind of a family, with the levels above it.
function checkLevel(folder, chain) {
  const top = chain.length === 0;
  const blueprintPath = join(folder, BLUEPRINT_PAGE);
  const configPath = join(folder, CONFIG_PAGE);
  const overviewPath = join(folder, OVERVIEW);

  // The points of every config on the chain, this level's included.
  let own = [];
  if (existsSync(configPath)) {
    const configLines = sections(configPath).get(CONFIG);
    if (configLines) {
      own = points(configLines);
    } else {
      problems.push(`${configPath}: no ## ${CONFIG}, the choices each model of ${basename(folder)} makes`);
    }
  } else if (top) {
    problems.push(`${configPath}: missing, the config of ${basename(folder)}: the choices each of its models makes, under ## ${CONFIG}`);
  }
  const clashing = own.filter((point) => BLUEPRINT_LINES.includes(point.toLowerCase()));
  if (clashing.length) {
    problems.push(`${configPath}, ${CONFIG}: names ${clashing.join(', ')}, a line of a blueprint. Give the point another name`);
  }
  const all = [...chain.flatMap((level) => level.points), ...own];

  // What the blueprints on the chain answer for every model below them.
  const answered = new Set(chain.flatMap((level) => [...level.answered]));
  const blueprintLines = existsSync(blueprintPath) ? sections(blueprintPath).get(BLUEPRINT) : undefined;
  const blueprint = blueprintLines ? fields(ownList(blueprintLines)) : new Map();
  if (!blueprintLines) {
    problems.push(`${blueprintPath}: no ## ${BLUEPRINT}. Every level of a type has its blueprint in ${BLUEPRINT_PAGE}`);
  } else {
    blueprints += 1;
    if (blueprint.has(OLD_META_SPEC)) {
      problems.push(`${blueprintPath}, ${BLUEPRINT}: holds a meta spec. Move its points to ${configPath}, a line each under ## ${CONFIG}`);
    }
    if (top) {
      const empty = missing(blueprint, TOP_FIELDS);
      if (empty.length) {
        problems.push(`${blueprintPath}, ${BLUEPRINT}: no ${empty.join(', ')}`);
      }
      if (blueprint.get('style') && !blueprint.get('style').includes(STYLE)) {
        problems.push(`${blueprintPath}, ${BLUEPRINT}: the style line does not link ${STYLE}`);
      }
    } else {
      const family = (blueprint.get(FAMILY.toLowerCase()) ?? '').match(LINK);
      const above = join(chain.at(-1).folder, BLUEPRINT_PAGE);
      if (!family || resolved(family[1], blueprintPath, docs) !== above) {
        problems.push(`${blueprintPath}, ${BLUEPRINT}: no ${FAMILY} line that links ${above}, the blueprint one level up`);
      }
    }
    for (const point of all) {
      const answer = blueprint.get(point.toLowerCase());
      if (!answer || clashing.includes(point)) {
        continue;
      }
      if (BARE_NONE.test(answer)) {
        problems.push(`${blueprintPath}, ${BLUEPRINT}: ${point} is none with no reason. Write it as none - and the reason`);
      }
      answered.add(point);
    }
  }
  const toAnswer = all.filter((point) => !answered.has(point));
  // Traits and states add up the chain, and the nearest set of captures holds.
  const traits = [...(chain.at(-1)?.traits ?? []), ...listed(blueprint.get('traits'))];
  const states = [...(chain.at(-1)?.states ?? []), ...listed(blueprint.get('states'))];
  const captures = blueprint.get('captures') ? listed(blueprint.get('captures')) : chain.at(-1)?.captures;
  const traitsNamed = Boolean(chain.at(-1)?.traitsNamed) || blueprint.has('traits');

  const overview = existsSync(overviewPath) ? sections(overviewPath) : new Map();
  if (!existsSync(overviewPath)) {
    problems.push(`${overviewPath}: missing, what ${basename(folder)} is, with its kinds and its models`);
  } else if (overview.has(OLD_ENTRIES) && !overview.has(MODELS)) {
    problems.push(`${overviewPath}: lists its assets under ## ${OLD_ENTRIES}. Name the section ## ${MODELS}, and move the pages it links to ${join(folder, MODELS_FOLDER)}/`);
  }

  const kinds = folders(folder).filter((name) => name !== MODELS_FOLDER);
  const kindList = linked(overview.get(KINDS) ?? [], overviewPath, docs);
  for (const kind of kinds) {
    if (!kindList.found.includes(join(folder, kind, OVERVIEW))) {
      problems.push(`${join(folder, kind)}: a kind not listed in ${overviewPath}, under ## ${KINDS}, by its ${OVERVIEW}`);
    }
  }

  const modelFolder = join(folder, MODELS_FOLDER);
  const pages = pagesIn(modelFolder);
  const modelList = linked(overview.get(MODELS) ?? [], overviewPath, docs);
  for (const target of [...kindList.dead, ...modelList.dead]) {
    problems.push(`${overviewPath}: links ${target}, which is no page`);
  }
  for (const file of pages) {
    if (!modelList.found.includes(join(modelFolder, file))) {
      problems.push(`${join(modelFolder, file)}: not listed in ${overviewPath}, under ## ${MODELS}`);
    }
  }
  for (const path of modelList.found) {
    if (dirname(path) !== modelFolder) {
      problems.push(`${overviewPath}: lists ${path} under ## ${MODELS}. A model's page stands in ${modelFolder}/`);
      continue;
    }
    models += 1;
    checkModel(path, toAnswer, traits, states, captures, traitsNamed);
  }

  const level = { folder, points: own, answered, traits, states, captures, traitsNamed };
  for (const kind of kinds) {
    checkLevel(join(folder, kind), [...chain, level]);
  }
}

function checkModel(path, toAnswer, chainTraits, chainStates, captures, traitsNamed) {
  const old = OLD_MODEL_FIELDS.filter((field) => fields(opening(path)).has(field));
  if (old.length) {
    problems.push(`${path}: opens with fields. Move its answers under ## ${CONFIG}, a ### per group of its config, its role to the summary, its look to its Aesthetics section, and where its files and its sheet stand to the process page`);
    return;
  }
  const configLines = sections(path).get(CONFIG);
  if (!configLines) {
    problems.push(`${path}: no ## ${CONFIG}, its answers by the groups of its config`);
    return;
  }
  const model = fields(configLines);
  const unanswered = missing(model, toAnswer);
  if (unanswered.length) {
    problems.push(`${path}: the config's ${unanswered.join(', ')} unanswered. Answer each, none or open while undecided`);
  }
  const bare = toAnswer.filter((point) => BARE_NONE.test(model.get(point.toLowerCase()) ?? ''));
  if (bare.length) {
    problems.push(`${path}: ${bare.join(', ')} none with no reason. Write each as none - and the reason`);
  }
  for (const point of BRAND_POINTS) {
    const answer = model.get(point) ?? '';
    if (!answer || NONE_WITH_REASON.test(answer) || OPEN.test(answer)) {
      continue;
    }
    const link = answer.match(LINK);
    if (!link || !resolved(link[1], path, docs)) {
      problems.push(`${path}: its ${point} names no brand entry. Link the brand's entry in the content`);
    }
  }
  if (!traitsNamed && !model.has('traits')) {
    problems.push(`${path}: its traits named nowhere. Name them, or none, on a blueprint up its chain, or answer Traits under its ## ${CONFIG}`);
  }
  const named = [...new Set([...chainTraits, ...listed(model.get('traits'))])];
  const states = [...chainStates, ...listed(model.get('states'))].map((state) => state.toLowerCase());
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
  if (captures) {
    const shown = new Set([...readFileSync(path, 'utf8').matchAll(IMAGE)].map((match) => match[1] ?? match[2]));
    if (shown.size > captures.length) {
      problems.push(`${path}: shows ${shown.size} captures, past the ${captures.length} of its set: ${captures.join(', ')}. A ticket's proof stays in its Done part`);
    }
  }
}

for (const type of types) {
  checkLevel(join(design, type), []);
}

if (problems.length) {
  console.error(`assets: ${problems.length} problem${problems.length === 1 ? '' : 's'}\n${problems.map((problem) => `- ${problem}`).join('\n')}`);
  process.exit(1);
}
console.log(`assets: the style, ${blueprints} blueprints and ${models} models in ${design} hold.`);
