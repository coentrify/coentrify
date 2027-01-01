#!/usr/bin/env node
// Healing Append: adds one entry to the healing log.
//
// usage: healing-append.mjs <log> <what went wrong> <what changed> [commit]
//
// Run from the root of the project, once the change is committed. It appends one line, - <date> - <what went
// wrong> - <what changed> - <commit>, with today's date and the current commit unless one is named. A named
// commit is resolved in the log's repository and written the way git shortens it, and one git does not know
// refuses. It
// creates the log with its title when it does not exist. It refuses an empty part, a part that holds " - ",
// which would break the shape, and a semicolon, since one entry holds one change. A refusal changes nothing.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { git } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const TITLE = '# Healing Log';
const SEPARATOR = ' - ';
const SEMICOLON = ';';
const RULE = '(Healing Log)';

function refuse(message) {
  console.error(`healing: ${message} ${RULE}`);
  throw new Exit(1);
}

const [log, wrong, changed, named, ...unread] = process.argv.slice(2);
if (log === undefined || unread.length > 0) {
  console.error('healing: usage: healing-append.mjs <log> <what went wrong> <what changed> [commit]');
  throw new Exit(2);
}
let commit = named ?? git(['rev-parse', '--short', 'HEAD']).trim();
if (named !== undefined && named.trim() !== '') {
  const folder = existsSync(dirname(log)) ? dirname(log) : '.';
  const resolved = spawnSync('git', ['rev-parse', '--verify', '--quiet', '--short', `${named.trim()}^{commit}`], { cwd: folder, encoding: 'utf8' });
  if (resolved.status !== 0) {
    refuse(`git knows no commit ${named.trim()} in the log's repository. Name the commit of the change, once it is committed.`);
  }
  commit = resolved.stdout.trim();
}
const parts = [['what went wrong', wrong], ['what changed', changed], ['the commit', commit]];
for (const [name, part] of parts) {
  if (!part?.trim()) {
    refuse(`${name} is empty. An entry names what went wrong, what changed and the commit.`);
  }
  if (part.includes(SEPARATOR)) {
    refuse(`${name} holds " - ", which would break the entry's shape. Word it without the dash.`);
  }
  if (part.includes(SEMICOLON)) {
    refuse(`${name} holds a semicolon. One entry holds one change, so append another for the next.`);
  }
}
const now = new Date();
const pad = (number) => String(number).padStart(2, '0');
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const line = `- ${[date, wrong.trim(), changed.trim(), commit.trim()].join(SEPARATOR)}`;
if (!existsSync(log)) {
  mkdirSync(dirname(log), { recursive: true });
  writeFileSync(log, `${TITLE}\n`);
}
const text = readFileSync(log, 'utf8').replace(/\n*$/, '');
// An entry follows the one before it, and stands a blank line below a heading or a line of text.
const gap = text.split('\n').at(-1).startsWith('- ') ? '\n' : '\n\n';
writeFileSync(log, `${text}${gap}${line}\n`);
console.log(log);
