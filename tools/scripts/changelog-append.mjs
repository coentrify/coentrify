#!/usr/bin/env node
// Changelog Append: adds one line to a version's changelog, in a project without tickets.
//
// usage: changelog-append.mjs <page> <entry>
//
// Run from the root of the project, at every landing, with the version's page and its entry: one bullet that
// ends in its time, - <what changed> `HH:MM`. It appends the entry at the bottom of the page's one ## Changed
// list. It refuses a page with any section but Changed, an entry with a heading, more than one bullet, a
// bullet with a semicolon, and a bullet without its time, and refuses while a merge is in progress in the
// page's repository. A refusal changes nothing.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { Exit } from './exit.mjs';

const CHANGED = 'Changed';
const SECTION = /^## (.+)$/gm;
const HEADING = /^#/m;
const BULLET = /^- /gm;
const TIME = / `\d{2}:\d{2}`$/;
const SEMICOLON = ';';
const SHAPE = '- <what changed> `HH:MM`';
const RULE = '(Changelog Per Version, Without Tickets)';

function refuse(message) {
  console.error(`changelog: ${message} ${RULE}`);
  throw new Exit(1);
}

const [page, entry, ...unread] = process.argv.slice(2);
if (page === undefined || entry === undefined || unread.length > 0) {
  console.error(`changelog: usage: changelog-append.mjs <page> <entry>, the entry one bullet, ${SHAPE}`);
  throw new Exit(2);
}
if (!existsSync(page)) {
  refuse(`${page} does not exist. Name the version's page, which holds one ## ${CHANGED} list.`);
}
const merging = spawnSync('git', ['rev-parse', '-q', '--verify', 'MERGE_HEAD'], { cwd: dirname(page) });
if (merging.status === 0) {
  refuse('a merge is in progress. Append once the merge is done.');
}
const text = readFileSync(page, 'utf8');
const sections = [...text.matchAll(SECTION)].map((match) => match[1].trim());
if (sections.length !== 1 || sections[0] !== CHANGED) {
  refuse(`${page} holds the sections ${sections.join(', ') || 'none'}. A page holds one ## ${CHANGED} list.`);
}
const line = entry.trim();
if (HEADING.test(line)) {
  refuse('the entry holds a heading. An entry is one bullet.');
}
if ((line.match(BULLET) ?? []).length !== 1 || line.includes('\n') || !line.startsWith('- ')) {
  refuse(`the entry is not one bullet. Write it as ${SHAPE}.`);
}
if (line.includes(SEMICOLON)) {
  refuse('the entry holds a semicolon, which chains two items. Append each item as an entry of its own.');
}
if (!TIME.test(line)) {
  refuse(`the entry does not end in its time. Write it as ${SHAPE}.`);
}
const kept = text.replace(/\n*$/, '');
// An entry follows the one before it, and stands a blank line below the heading of an empty list.
const gap = kept.split('\n').at(-1).startsWith('- ') ? '\n' : '\n\n';
writeFileSync(page, `${kept}${gap}${line}\n`);
console.log(page);
