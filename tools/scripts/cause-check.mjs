#!/usr/bin/env node
// The Cause Check: refuses a cause in an open bug with no word on how the cause is known (A Bug Is A Signal).
//
// usage: cause-check.mjs [<page>...]
//
// Run from the root of the project. With no page it runs as a step of the pre-commit hook, on the lines the commit adds
// under "## Current Situation" of each bug, records and the archive aside. With pages it reads them whole as they stand
// on disk, and says how many bugs and causes it read.
//
// A cause is a list item or a paragraph that says "because", "due to", "caused by" or "since", outside quotes and code.
// "Since" with a time after it is none. The item says in brackets how the cause is known, "(checked)" or "(argued)".
import { existsSync, readFileSync } from 'node:fs';
import { TICKET_PREFIXES, addedLines, finish, isDocsPage, isEntryPoint, isUnread, project, proseLines, stagedChanges, stagedText } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const NAME = 'causes';
const RULE = '(A Bug Is A Signal, The Cause)';
const IS_BUG = /^---\r?\n(?:(?!---).*\r?\n)*?id: *["']?BUG-\d+/;
const SITUATION = /^## Current Situation\s*$/;
const NEXT_PART = /^#{1,2} /;
const EMPTY = /^\s*$/;
const NEW_ITEM = /^\s*(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>|\|)/;
const QUOTED = /"[^"]*"|“[^”]*”/g;
const LINK = /\[([^\]]*)\]\([^)]*\)/g;
const KNOWN = /\((?:checked|argued)\b[^)]*\)/i;
const SEEN = /\(seen\b[^)]*\)/i;
// What may follow "since" where it tells a time: a date, a version or a clock, a count of days, a named day or month, the
// last of something, or an event with nothing said of it.
const EVENT = `(?:release|update|upgrade|launch|landing|start|beginning|move|change|version(?: [\\w.]+)?|v\\d[\\w.]*|(?:${TICKET_PREFIXES.join('|')})-\\d+)`;
const TIME = [
  '\\d{4}\\b', '\\d+[.:]\\d', '\\d+ (?:minute|hour|day|week|month|year|version|release)s?\\b', 'then\\b', 'yesterday\\b', '(?:the )?(?:last|first|latest|previous)\\b',
  '(?:mon|tues|wednes|thurs|fri|satur|sun)day\\b', '(?:january|february|march|april|may|june|july|august|september|october|november|december)\\b',
  `(?:the )?${EVENT}(?=\\s*(?:[,.;:)]|$|of\\b|landed\\b|was released\\b))`,
].join('|');
const CAUSE = new RegExp(`\\b(because|due to|caused by|since(?!\\s*(?:[.,;:)]|$)|\\s+(?:${TIME})))\\b`, 'i');

// The items under Current Situation, each with its text and the numbers of its lines, quotes and addresses left out.
function itemsOf(text) {
  const items = [];
  let isInside = false;
  let isOpen = false;
  for (const [number, line] of proseLines(text)) {
    if (NEXT_PART.test(line)) {
      isInside = SITUATION.test(line);
      isOpen = false;
    } else if (EMPTY.test(line)) {
      isOpen = false;
    } else if (isInside && (NEW_ITEM.test(line) || !isOpen)) {
      items.push({ lines: [number], text: line });
      isOpen = true;
    } else if (isInside) {
      items.at(-1).lines.push(number);
      items.at(-1).text += ` ${line.trim()}`;
    }
  }
  return items.map((item) => ({ ...item, text: item.text.replace(LINK, '$1').replace(QUOTED, '') })).map((item) => ({ ...item, cause: item.text.match(CAUSE)?.[1] })).filter(({ cause }) => cause !== undefined);
}

const problemOf = (page, { lines, text, cause }) => {
  if (KNOWN.test(text)) {
    return [];
  }
  const seen = SEEN.test(text) ? ' The line says (seen), and what is seen is the symptom.' : '';
  const time = /^since$/i.test(cause) ? ' Where "since" tells a time, write "from ... on".' : '';
  return [`${page}:${lines[0]}: "${cause}" gives a cause, and nothing says how it is known.${seen} Find the cause by a run and write (checked), or mark the line (argued).${time} ${RULE}`];
};

if (isEntryPoint(import.meta.url)) {
  const { docs } = project();
  const given = process.argv.slice(2);
  const missing = given.filter((page) => !existsSync(page));
  if (missing.length > 0) {
    console.error(`${NAME}: no page at ${missing.join(', ')}\nusage: cause-check.mjs [<page>...]`);
    throw new Exit(2);
  }
  const pages = given.length > 0 ? given : stagedChanges().map(({ path }) => path).filter((path) => isDocsPage(path, docs) && !isUnread(path, docs));
  const bugs = pages.map((page) => [page, given.length > 0 ? readFileSync(page, 'utf8') : stagedText(page)]).filter(([, text]) => IS_BUG.test(text));
  if (given.length > 0 && bugs.length === 0) {
    console.error(`${NAME}: none of the ${given.length} pages is a bug, so nothing was read`);
    throw new Exit(2);
  }
  const causes = bugs.flatMap(([page, text]) => {
    const found = itemsOf(text);
    const added = given.length > 0 || found.length === 0 ? undefined : addedLines(page);
    return found.filter(({ lines }) => added === undefined || lines.some((line) => added.has(line))).map((item) => [page, item]);
  });
  finish(NAME, causes.flatMap(([page, item]) => problemOf(page, item)));
  if (given.length > 0) {
    console.log(`${NAME}: read ${bugs.length} ${bugs.length === 1 ? 'bug' : 'bugs'} and ${causes.length} ${causes.length === 1 ? 'cause' : 'causes'}`);
  }
}
