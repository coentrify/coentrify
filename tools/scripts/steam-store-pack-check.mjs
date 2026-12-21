#!/usr/bin/env node
// The Steam Store Pack Check: holds a game's Steam store pack to the sizes table of Steam Store Assets.
//
// usage: steam-store-pack-check.mjs
//
// Run from the root of the repository, by hand or in the pipeline, once the pack changes. The pack's folder is
// storePack in steam.json, steam/store-pack when left out or when there is no steam.json. The table is read
// from the Steam Store Assets standard in the installed package, so the standard is the one source of the
// sizes. It refuses a missing required file, a file whose bytes are not its format, a file off its size, and
// fewer files of a pattern, such as screenshot-*.png, than the table asks for. A page whose table no longer
// parses ends with exit code 2 and names the row.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageSize } from './image-size.mjs';
import { DEFAULT_STORE_PACK, readSteamConfig } from './steam-config.mjs';
import { Exit } from './exit.mjs';

const STANDARD = fileURLToPath(new URL('../../standards/steam/steam-store-assets.md', import.meta.url));
const STANDARD_NAME = 'Steam Store Assets';
const ROW = /^\|\s*([^|]+?)\s*\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(yes|no)\s*\|$/;
const EXACT = /^(\d+)x(\d+)$/;
const WIDE_OR_TALL = /^(\d+) wide or (\d+) tall$/;
const AT_LEAST = /^at least (\d+)x(\d+), (\d+):(\d+), at least (\d+)$/;
const WILDCARD = '*';

// The rows of the sizes table, each with the rule its size cell states.
function readTable() {
  const rows = [];
  for (const line of readFileSync(STANDARD, 'utf8').split('\n')) {
    const match = ROW.exec(line.trim());
    if (match === null) {
      continue;
    }
    const [, asset, file, size, format, required] = match;
    let rule;
    let found;
    if ((found = EXACT.exec(size)) !== null) {
      rule = { kind: 'exact', width: Number(found[1]), height: Number(found[2]) };
    } else if ((found = WIDE_OR_TALL.exec(size)) !== null) {
      rule = { kind: 'wideOrTall', width: Number(found[1]), height: Number(found[2]) };
    } else if ((found = AT_LEAST.exec(size)) !== null) {
      rule = { kind: 'atLeast', width: Number(found[1]), height: Number(found[2]), ratioW: Number(found[3]), ratioH: Number(found[4]), count: Number(found[5]) };
    } else {
      console.error(`steam-store-pack: the ${asset} row of ${STANDARD_NAME} gives the size "${size}", which the check does not read. Write it as 920x430, "1280 wide or 720 tall" or "at least 1920x1080, 16:9, at least 5"`);
      throw new Exit(2);
    }
    rows.push({ asset, file, format, required: required === 'yes', rule });
  }
  if (rows.length === 0) {
    console.error(`steam-store-pack: ${STANDARD_NAME} holds no sizes table the check reads`);
    throw new Exit(2);
  }
  return rows;
}

function matches(name, file) {
  if (!file.includes(WILDCARD)) {
    return name === file;
  }
  const [head, tail] = file.split(WILDCARD);
  return name.length > head.length + tail.length && name.startsWith(head) && name.endsWith(tail);
}

function sizeProblem(rule, { width, height }) {
  const actual = `${width}x${height}`;
  if (rule.kind === 'exact' && (width !== rule.width || height !== rule.height)) {
    return `${actual}, where Steamworks takes ${rule.width}x${rule.height}`;
  }
  if (rule.kind === 'wideOrTall' && width !== rule.width && height !== rule.height) {
    return `${actual}, where Steamworks takes ${rule.width} wide or ${rule.height} tall`;
  }
  if (rule.kind === 'atLeast' && (width < rule.width || height < rule.height || width * rule.ratioH !== height * rule.ratioW)) {
    return `${actual}, where Steamworks takes at least ${rule.width}x${rule.height} at ${rule.ratioW}:${rule.ratioH}`;
  }
  return undefined;
}

const { config } = readSteamConfig();
const pack = config?.storePack ?? DEFAULT_STORE_PACK;
let names;
try {
  names = readdirSync(pack);
} catch {
  console.error(`steam-store-pack: the store pack ${pack} is missing. Export it from the sizes table, or set storePack in steam.json (${STANDARD_NAME})`);
  throw new Exit(1);
}
const problems = [];
for (const row of readTable()) {
  const files = names.filter((name) => matches(name, row.file)).sort();
  const wanted = row.rule.kind === 'atLeast' ? row.rule.count : 1;
  if (row.required && files.length < wanted) {
    const have = row.file.includes(WILDCARD) ? `, ${files.length} found` : '';
    problems.push(`${pack}/${row.file}: the ${row.asset} needs ${wanted === 1 ? 'its file' : `at least ${wanted} files`}${have}. Export it from the sizes table (${STANDARD_NAME})`);
  }
  for (const name of files) {
    const size = imageSize(readFileSync(join(pack, name)));
    if (size === undefined || size.format !== row.format) {
      problems.push(`${pack}/${name}: the ${row.asset} is no ${row.format}. Export it as ${row.format} (${STANDARD_NAME})`);
      continue;
    }
    const problem = sizeProblem(row.rule, size);
    if (problem !== undefined) {
      problems.push(`${pack}/${name}: the ${row.asset} is ${problem}. Export it at that size (${STANDARD_NAME})`);
    }
  }
}
for (const line of problems) {
  console.error(`steam-store-pack: ${line}`);
}
if (problems.length > 0) {
  throw new Exit(1);
}
console.log(`steam-store-pack: ${pack} holds every asset at its size`);
