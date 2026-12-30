#!/usr/bin/env node
// The Cleared Ideas Check: holds each idea a commit takes off the dump to a row that says where the idea stands now
// (Processing The Ideas: The Rows).
//
// usage: cleared-ideas-check.mjs
//
// Run from the root of the project, as a step of the pre-commit hook. The dump is ideas/dump.md under the docs, with the
// pages beside it whose name opens with "dump" and those in a folder "dump". The rows stand in a table under a heading
// "Cleared Ideas" on any page of the docs but the standards, whose tables are examples:
//
// | Part | Page | Words On The Page | Replaced By |
//
// A part holds words of the idea as they stood in the dump, and its page holds the quoted words. A part that newer words
// replaced links their log entry, newer than every entry the idea names. The check cannot tell whether an idea was split
// into all its parts, so it prints the words no row holds.
import { posix } from 'node:path';
import { changedLines, finish, git, isDocsPage, isEntryPoint, isUnread, project, readObjects, stagedChanges, stagedPaths } from './docs-checks.mjs';
import { git as look } from './tickets.mjs';
import { Exit } from './exit.mjs';

const NAME = 'cleared-ideas';
const RULE = '(Processing The Ideas: The Rows)';
const HOW = `Under "### Cleared Ideas" in the ticket's Done part, give each part of an idea a row, with its words as they stood in the dump and the words of the page that holds it:

| Part | Page | Words On The Page | Replaced By |
| --- | --- | --- | --- |

A part no page holds stays in the dump.`;
const HEADING = /^#{2,6} Cleared Ideas\s*$/;
const ANY_HEADING = /^#{1,6} /;
const DUMP = /^dump(?:[^/]*\.md|\/.+\.md)$/;
const LINK = /\[([^\]]*)\]\(([^)\s]*)[^)]*\)/g;
const ADDRESS = /\]\(([^)#\s]+)[^)]*\)/;
const LOG_ENTRY = /\b(\d{4}-\d{2}-\d{2})(?:\.md)?#(\d{4})\b/g;
const TAG = /`[^`]*`[^\p{L}\p{N}]*$/u;
const LONE_LINK = /^\W*\[[^\]]*\]\([^)]*\)\W*$/;
const DIVIDER = /^[\s|:-]*$/;
const TICKET = /^\/tickets\/([A-Z][A-Z0-9]*-\d+)$/;
const FOLDER_PAGES = ['index.md', 'overview.md'];
const QUOTE = 3;
const ALIKE = 4;
const MENDED = 2;
const DAY_TURNS_AT = '0400';
const SHOWN = 90;

// A text as its bare words, a space around each, so one text stands in another only by whole words.
const wordsOf = (text) => ` ${text.replace(LINK, '$1').normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
const countOf = (words) => words.split(' ').filter(Boolean).length;

// The log entries a text names, each as its day and minute in the order they were written: a day of the log turns at 04:00.
const entriesIn = (text) => [...text.matchAll(LOG_ENTRY)].map(([, day, minute]) => ({ name: `${day}#${minute}`, order: `${day}${minute < DAY_TURNS_AT ? 1 : 0}${minute}` })).toSorted((one, other) => (one.order < other.order ? -1 : 1));

// The words of an idea, without its log entries and its tag. An idea that is the text of its own log link keeps that text.
function ideaOf(line) {
  const bare = wordsOf(line.replace(LINK, (link, text, address) => (address.match(LOG_ENTRY) ? '' : text)).replace(LOG_ENTRY, '').replace(TAG, ''));
  return countOf(bare) > 0 ? bare : wordsOf(line.replace(TAG, ''));
}

// An idea as a message shows it: without its log entries, its tag and the mark of its list, and cut where it runs long.
function shown(line) {
  const bare = line.replace(TAG, '').replace(LINK, (link, text, address) => (address.match(LOG_ENTRY) && countOf(wordsOf(line.replace(LINK, ''))) > 0 ? '' : text)).replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '').replace(/[\s(),]+$/, '');
  return bare.length > SHOWN ? `${bare.slice(0, SHOWN).trimEnd()} ...` : bare;
}

// The lines of a dump page that are its own and no idea: the headings, the summary under the title and a link to a page.
const summaryOf = (text) => text.match(/^# .*\n\s*\n(?!\s*(?:[-*+|>]|\d+[.)])\s)([^\n]+)/m)?.[1];
const isIdea = (line) => !ANY_HEADING.test(line) && !DIVIDER.test(line) && (!LONE_LINK.test(line) || line.match(LOG_ENTRY) !== null);

const bagOf = (words) => {
  const bag = new Map();
  for (const word of words.split(' ').filter(Boolean)) {
    bag.set(word, (bag.get(word) ?? 0) + 1);
  }
  return bag;
};
const missingFrom = (bag, other) => [...bag].reduce((sum, [word, count]) => sum + Math.max(0, count - (other.get(word) ?? 0)), 0);

// The ideas that left the dump: the lines the commit takes off that stand on no page of the ideas any more, neither whole
// nor with a word or two mended.
function ideasThatLeft(docs) {
  const folder = `${docs}/ideas`;
  const { removed, added } = changedLines(git(['diff', '--cached', '-U0', '--no-ext-diff', '--no-color', '--no-renames', '--', folder]));
  const gone = removed.filter(({ path, text }) => DUMP.test(path.slice(folder.length + 1)) && isIdea(text));
  if (gone.length === 0) {
    return { left: [], added: [] };
  }
  const summaries = new Map([...new Set(gone.map(({ path }) => path))].map((path) => [path, summaryOf(git(['show', `HEAD:${path}`]))]));
  const pages = git(['ls-files', '--cached', '-z', '--', folder]).split('\0').filter(Boolean);
  const kept = [...readObjects(pages.map((path) => `:${path}`))].flatMap(([, page]) => page.toString('utf8').split('\n').filter(isIdea).map(ideaOf));
  const whole = new Set(kept);
  const text = kept.join('\n');
  const news = added.filter(isIdea).map(ideaOf).map((words) => ({ words, bag: bagOf(words) }));
  const stays = (words) => {
    const count = countOf(words);
    const bag = bagOf(words);
    if (count < ALIKE) {
      return whole.has(words) || news.some((line) => line.words.startsWith(words));
    }
    return text.includes(words) || news.some((line) => {
      const lost = missingFrom(bag, line.bag);
      return lost <= Math.min(MENDED, Math.floor(count / ALIKE)) && lost <= missingFrom(line.bag, bag);
    });
  };
  const left = gone.filter(({ path, text: line }) => line !== summaries.get(path)).map(({ text: line }) => ({ line: line.trim(), words: ideaOf(line), entries: entriesIn(line) }));
  return { left: left.filter(({ words }) => countOf(words) > 0 && !stays(words)), added: news.map(({ words }) => words) };
}

const cellsOf = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.replaceAll('\\|', '|').trim());

// The rows of a page, and the page's text without them, since a row is no place for the idea it is about.
function readRows(page, text) {
  const rows = [];
  const rest = [];
  let isInside = false;
  let hasHead = false;
  for (const [index, line] of text.split('\n').entries()) {
    if (ANY_HEADING.test(line)) {
      isInside = HEADING.test(line);
      hasHead = false;
    }
    if (!isInside) {
      rest.push(line);
    } else if (line.trimStart().startsWith('|') && DIVIDER.test(line)) {
      hasHead = true;
    } else if (line.trimStart().startsWith('|') && hasHead) {
      const [part = '', place = '', quote = '', by = ''] = cellsOf(line);
      rows.push({ page, line: index + 1, raw: line, part, words: wordsOf(part), address: place.match(ADDRESS)?.[1], quote, by: entriesIn(by).at(-1) });
    }
  }
  return { rows, rest: rest.join('\n') };
}

// An address with its escapes read, such as %20 for a space, or as written where it holds a bare %.
function decoded(address) {
  try {
    return decodeURI(address);
  } catch {
    return address;
  }
}

// The words of the page an address names, as the commit leaves it, or undefined where there is none.
const read = new Map();
function wordsAt(address, page, docs) {
  const key = `${address.startsWith('/') ? '' : posix.dirname(page)} ${address}`;
  if (!read.has(key)) {
    const id = address.match(TICKET)?.[1];
    const bases = address.startsWith('/') ? [posix.join(docs, address), posix.join('.', address)] : [posix.join(posix.dirname(page), address)];
    const names = id
      ? look('grep', '--cached', '-l', '-z', '-E', `^id: *${id}[[:space:]]*$`, '--', docs).split('\0').filter(Boolean)
      : bases.map((base) => decoded(base).replace(/\.html$/, '')).flatMap((base) => [base, `${base}.md`, ...FOLDER_PAGES.map((file) => posix.join(base, file))]).filter((name) => name.endsWith('.md'));
    const [found] = readObjects(names.map((name) => `:${name}`));
    read.set(key, found && { path: found[0].slice(1), words: wordsOf(readRows(found[0], found[1].toString('utf8')).rest) });
  }
  return read.get(key);
}

// What is wrong with a row, for an idea it is about or by itself, or undefined.
function faultOf({ page, part, address, quote, by }, idea, docs) {
  const newest = idea?.entries.at(-1);
  if (by && newest && by.order <= newest.order) {
    return `the log entry ${by.name} that replaced "${part}" is no newer than ${newest.name}, the newest one the idea names. Link the newer words, or keep the part in the dump`;
  }
  if (by && (address === undefined || countOf(wordsOf(quote)) === 0)) {
    return undefined;
  }
  if (address === undefined) {
    return `the row for "${part}" links no page that holds it`;
  }
  const place = wordsAt(address, page, docs);
  if (place === undefined) {
    return `there is no page at ${address}, which the row for "${part}" links`;
  }
  if (place.path.startsWith(`${docs}/records/`)) {
    return `the row for "${part}" quotes ${address}, and a record keeps every word that was ever said. Link the page that holds the part now`;
  }
  if (countOf(wordsOf(quote)) < QUOTE) {
    return `the row for "${part}" quotes fewer than three words of ${address}, which shows the subject alone. Copy the words that hold the part`;
  }
  return place.words.includes(wordsOf(quote)) ? undefined : `${address} does not hold "${quote}". Copy the page's own words for "${part}", or keep the part in the dump`;
}

// The words of an idea that neither a row nor a new line of the ideas holds.
function openWords({ words }, rows, added) {
  const held = [...rows.map((row) => row.words), ...added].filter((part) => countOf(part) > 0).toSorted((one, other) => other.length - one.length);
  return held.reduce((rest, part) => rest.split(part).join(' | '), words).split('|').map((piece) => piece.trim()).filter((piece) => countOf(piece) >= QUOTE);
}

if (isEntryPoint(import.meta.url)) {
  const { docs, standards } = project();
  if (!stagedPaths().some((path) => isDocsPage(path, docs))) {
    throw new Exit(0);
  }
  const { left, added } = ideasThatLeft(docs);
  const pages = look('grep', '--cached', '-l', '-z', '-E', '^#{2,6} Cleared Ideas[[:space:]]*$', '--', docs).split('\0').filter((path) => path !== '' && !path.startsWith(`${standards}/`));
  const rows = [...readObjects(pages.map((page) => `:${page}`))].flatMap(([name, text]) => readRows(name.slice(1), text.toString('utf8')).rows);
  const open = stagedChanges().map(({ path }) => path).filter((path) => pages.includes(path) && !isUnread(path, docs));
  const fresh = new Set(open.length > 0 ? changedLines(git(['diff', '--cached', '-U0', '--no-ext-diff', '--no-color', '--no-renames', '--', ...open])).added : []);
  const say = (row, fault) => `${row.page}:${row.line}: ${fault} ${RULE}`;
  const problems = rows.filter((row) => open.includes(row.page) && fresh.has(row.raw)).flatMap((row) => {
    const fault = countOf(row.words) === 0 ? 'the row names no part' : faultOf(row, undefined, docs);
    return fault ? [say(row, fault)] : [];
  });
  const cleared = left.map((idea) => {
    const about = rows.filter((row) => countOf(row.words) > 0 && idea.words.includes(row.words));
    const faults = about.map((row) => [row, faultOf(row, idea, docs)]);
    return { ...idea, rows: faults.filter(([, fault]) => fault === undefined).map(([row]) => row), faults: faults.filter(([, fault]) => fault !== undefined) };
  });
  const rowless = cleared.filter((idea) => idea.rows.length === 0);
  for (const { line, faults } of rowless) {
    problems.push(...(faults.length > 0 ? faults.map(([row, fault]) => say(row, fault)) : [`"${shown(line)}" left the dump, and no row says where it stands now ${RULE}`]));
  }
  if (rowless.some(({ faults }) => faults.length === 0)) {
    console.error(`${HOW}\n`);
  }
  finish(NAME, [...new Set(problems)]);
  if (cleared.length > 0) {
    console.log(`${NAME}: ${cleared.length} ${cleared.length === 1 ? 'idea left the dump, with its row' : 'ideas left the dump, each with its row'}`);
  }
  const dateless = cleared.filter(({ entries, rows: sound }) => entries.length === 0 && sound.some(({ by }) => by));
  if (dateless.length > 0) {
    console.log(`Replaced, and the idea names no log entry to compare with:\n${dateless.map(({ line }) => `- ${shown(line)}`).join('\n')}`);
  }
  const unheld = cleared.flatMap((idea) => openWords(idea, idea.rows, added).map((words) => `- "${words}", of ${shown(idea.line)}`));
  if (unheld.length > 0) {
    console.log(`No row holds these words. A part among them needs a row, or a line in the dump:\n${unheld.join('\n')}`);
  }
}
