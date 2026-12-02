#!/usr/bin/env node
// Reload Core Rules: puts the Core Rules back in context after a compaction, as a Claude Code SessionStart hook
// on compact.
//
// usage: reload-core-rules.mjs
//
// It reads the index, overview.md in the standards folder coentrify.json names, and prints every standard the
// Core Rules section of the index links to, in full and in order. It skips a link to a file that is not on
// disk, and prints nothing, and still succeeds, when the project has no index.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const INDEX_PAGE = 'overview.md';
const CORE_RULES = /^## Core Rules\s*$/;
const SECTION = /^## /;
const LINK = /^\s*-\s*\[[^\]]+\]\(([^)\s#]+\.md)(?:#[^)]*)?\)/;

const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
const index = join(config.folders?.standards ?? 'standards', INDEX_PAGE);
if (!existsSync(index)) {
  process.exit(0);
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
for (const page of pages.filter((path) => existsSync(path))) {
  console.log(readFileSync(page, 'utf8').trimEnd());
  console.log();
}
