#!/usr/bin/env node
// Reload Core Rules: puts the plan and the Core Rules back in context after a compaction, as a Claude Code SessionStart hook
// on compact.
//
// usage: reload-core-rules.mjs
//
// It prints the plan first, plan.md in the development docs, where there is one (The Plan Page).
// It reads the index, overview.md in the standards folder coentrify.json names, and prints the standards the
// Core Rules section of the index links to, in full and in order, while they fit under the 10,000 characters of
// a hook's output that Claude Code adds to the context. It then names the rest by path, with the order to read
// each in full before going on, so a rule is never printed cut and never lost silently. The whole output stays
// under the cap. It skips a link to a file that is not on disk, and prints nothing, and still succeeds, when the
// project has no index.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Exit } from './exit.mjs';

const INDEX_PAGE = 'overview.md';
const CAP = 10_000;
const CORE_RULES = /^## Core Rules\s*$/;
const SECTION = /^## /;
const LINK = /^\s*-\s*\[[^\]]+\]\(([^)\s#]+\.md)(?:#[^)]*)?\)/;

const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
const index = join(config.folders?.standards ?? 'standards', INDEX_PAGE);
if (!existsSync(index)) {
  throw new Exit(0);
}
let inside = false;
const pages = [];
for (const line of readFileSync(index, 'utf8').split('\n')) {
  if (SECTION.test(line)) {
    inside = CORE_RULES.test(line);
    continue;
  }
  const link = inside ? line.match(LINK) : null;
  if (link) {
    pages.push(join(dirname(index), link[1]));
  }
}
const plan = join(config.folders?.docs ?? 'docs', 'development/plan.md');
const rules = [plan, ...pages].filter((path) => existsSync(path)).map((path) => ({ path, text: `${readFileSync(path, 'utf8').trimEnd()}\n\n` }));
// The paths of the rules not printed, with the order to read each in full.
const footer = (rest) =>
  rest.length === 0
    ? ''
    : `Pages not printed here, past the ${CAP.toLocaleString('en-US')} characters a hook's output may hold, each to read in full now, in order, before going on:\n${rest.map(({ path }) => `- ${path}`).join('\n')}\n`;
let printed = 0;
let length = 0;
while (printed < rules.length && length + rules[printed].text.length + footer(rules.slice(printed + 1)).length <= CAP) {
  length += rules[printed].text.length;
  printed += 1;
}
process.stdout.write(`${rules.slice(0, printed).map(({ text }) => text).join('')}${footer(rules.slice(printed))}`);
