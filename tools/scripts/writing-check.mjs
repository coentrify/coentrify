#!/usr/bin/env node
// The Writing Check: holds the shape of what a commit adds to the docs, on the lines it adds alone, so an
// older page passes until a line of it is touched. The records and the archive stay out.
//
// usage: writing-check.mjs [--worktree [paths...]]
//
// Run from the root of the project, as a step of the pre-commit hook. The docs folder comes from
// coentrify.json. With --worktree, it reads the lines the working tree adds against the last commit, under the
// paths or the whole docs folder, an untracked page whole, and never reads or touches the index, so a builder
// that must not stage runs it before handing over. It refuses, naming the page, the line and the text:
// - a link's text or an image's caption that opens with a pronoun or a pointing word
// - a list item, a caption or a sentence that opens with a personal pronoun
// - a list a commit adds a line to, in which three or more items at one indent open with the same label
// - an added list item whose prose length, after stripping link addresses, exceeds 400 characters
// - on a knowledge page, a word of the work, an idea marked not decided, or a word that leans on an earlier
//   state, outside code and link addresses
// - on a knowledge page, one of the project's phases by its name, the H1 of each page under
//   development/phases, read in its own case, or a link to a phase's page. A page's own H1 and the text of a
//   link to any other page pass
// - on a knowledge page, a file path, a token with a slash and a file extension, in code or prose, outside link
//   addresses, HTML tags and web addresses, and a command: a fenced block in a shell language, or a code span
//   that holds a word and a flag or opens with npm, npx, node, git or ./
// It warns, and refuses nothing, about a number that equals the count of a table's rows on the same page, or of its rows
// that share a cell, since a number can match by chance, and about an active page past 400 lines or 30 KB.
import { posix } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { addedLines, finish, git, isDocsPage, isKnowledgePage, isUnread, project, proseLines, stagedChanges, stagedText, stagesAny, withoutAddresses, worktreeChanges } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const NAME = 'writing';
const POINTING_LINK = /!?\[((?:its|his|her|their|this|that|these|those|it|here|there|above|below)\b[^\]]*)\]\(/i;
const PRONOUN_OPENER = /(?:^\s*(?:[-*]|\d+\.)\s+|^|[.!?]\s+|!\[)(It|Its|They|Their|Them|He|She|His|Her)\b/;
const LIST_ITEM = /^(\s*)(?:[-*]|\d+\.)\s+(.*)$/;
const HEADING = /^#{1,6}\s/;
const LINK = /\[([^\]]*)\]\([^)]*\)/g;
const LABEL = /^\**([^:*]+?)\**:(?:\s|$)/;
const MAX_LABEL_WORDS = 4;
const SAME_LABELS = 3;
const WORK_WORDS = /\b(demos?|demoed|prototyp\w*|gr[ae]y[- ]?box\w*)\b/i;
const NOT_DECIDED = /\b(not decided|undecided)\b/i;
const TIME_WORDS = /\b(recently|no longer|anymore|for now|as discussed)\b/i;
const PHASES_FOLDER = 'development/phases';
const INDEX_PAGE = 'overview.md';
const TITLE = /^# (.+?)\s*$/m;
const H1 = /^# /;
const ALIASES = /^- Also called: (.+)$/m;
const CAPITALIZED = "[A-Z][\\w'-]*";
const ANY_LINK = /\[([^\]]*)\]\(([^)\s#]*)[^)]*\)/g;
const MARKDOWN = '.md';
const DRAFT_HEADING = /^#{1,6}\s+Issue For Coentrify\s*$/;
const SECTION_END = /^#{1,3}\s/;
const FILED = /^\W*Filed\b/;
const FILE_PATH = /(?<![\w/.-])\/?(?:[\w.-]+\/)+[\w-]+\.[A-Za-z][A-Za-z0-9]{0,5}(?![\w/-])/;
const NOT_A_PATH = /<[^>\n]*>|[a-z][a-z0-9+.-]*:\/\/\S+/gi;
const CODE = /`([^`]+)`/g;
const FLAGGED = /^[\w./-]+\s+(?:.*\s)?--?[A-Za-z]/;
const RUNNER = /^(?:(?:npm|npx|node|git)(?:\s|$)|\.\/)/;
const SHELL_FENCE = /^\s*```\s*(bash|sh|shell|zsh|fish|console|powershell|ps1|pwsh|cmd|bat)\b/i;
const TABLE_ROW = /^\s*\|/;
const RULE_CELL = /^:?-+:?$/;
// A count in a sentence, with no unit, date, version or path around it.
const COUNT = /(?<![\w.,:/#$-])\d{2,}(?![\w%:/-]|[.,]\d)/g;
const MAX_LINES = 400;
const MAX_BYTES = 30 * 1024;
const MAX_BULLET_CHARS = 400;
const WIRING = '(Docs Describe Behavior, Not Wiring)';

// The lines of a draft for coentrify whose state reads Filed: its issue's link has taken its place.
function filedDrafts(text) {
  const numbers = new Set();
  const lines = text.split('\n');
  lines.forEach((line, index) => {
    if (!DRAFT_HEADING.test(line)) {
      return;
    }
    const end = lines.findIndex((later, at) => at > index && SECTION_END.test(later));
    const section = lines.slice(index + 1, end === -1 ? lines.length : end);
    const state = section.find((row) => row.trim() !== '') ?? '';
    if (FILED.test(state)) {
      section.forEach((_, offset) => numbers.add(index + 2 + offset));
    }
  });
  return numbers;
}

// The lines that open a fenced block in a shell language, by their number.
function shellFences(text) {
  const found = new Map();
  let inCode = false;
  text.split('\n').forEach((line, index) => {
    if (!line.trimStart().startsWith('```')) {
      return;
    }
    const shell = inCode ? null : line.match(SHELL_FENCE);
    if (shell) {
      found.set(index + 1, shell[1]);
    }
    inCode = !inCode;
  });
  return found;
}

// The wiring a line of a knowledge page names: a command in a code span, or else a file path, in code or prose.
function wiringOf(raw) {
  const command = [...raw.matchAll(CODE)].map((span) => span[1].trim()).find((span) => FLAGGED.test(span) || RUNNER.test(span));
  if (command) {
    return `holds the command "${command}"`;
  }
  const path = withoutAddresses(raw).replace(NOT_A_PATH, ' ').match(FILE_PATH);
  return path ? `names the file path "${path[0]}"` : undefined;
}

// The lists of a page: items at one indent, ended by a blank line, a heading or a line of text. A deeper
// item opens a list of its own.
function lists(prose) {
  const found = [];
  let open = [];
  let last = 0;
  for (const [number, line] of prose) {
    const item = line.match(LIST_ITEM);
    const gap = number !== last + 1;
    last = number;
    if (!item || gap) {
      open = [];
      if (!item) {
        continue;
      }
    }
    const indent = item[1].length;
    open = open.filter((list) => list.indent <= indent);
    let list = open.find((candidate) => candidate.indent === indent);
    if (!list) {
      list = { indent, items: [] };
      open.push(list);
      found.push(list);
    }
    list.items.push([number, item[2]]);
  }
  return found;
}

function labelOf(text) {
  const label = text.replace(LINK, '').match(LABEL);
  if (!label) {
    return undefined;
  }
  const words = label[1].trim().split(/\s+/);
  return words.length <= MAX_LABEL_WORDS && label[1].trim() !== '' ? label[1].trim() : undefined;
}

const WORKTREE = '--worktree';
const USAGE = 'usage: writing-check.mjs [--worktree [paths...]]';
const args = process.argv.slice(2);
const worktree = args[0] === WORKTREE;
if ((args.length > 0 && !worktree) || args.slice(1).some((arg) => arg.startsWith('-'))) {
  console.error(USAGE);
  throw new Exit(2);
}
const { docs, standards } = project();
if (!worktree && !stagesAny({ folders: [docs] })) {
  throw new Exit(0);
}

// The text of a page and the changes to read: the working tree's against the last commit with --worktree, else
// the index's.
const textOf = (path) => (worktree ? (existsSync(path) ? readFileSync(path, 'utf8') : '') : stagedText(path));
const changes = worktree ? worktreeChanges(args.length > 1 ? args.slice(1) : [docs]) : stagedChanges();
const untracked = new Set(changes.filter((change) => change.untracked).map(({ path }) => path));
function linesAdded(page, text) {
  if (untracked.has(page)) {
    return new Set(text.split('\n').map((_, index) => index + 1));
  }
  return addedLines(page, worktree ? 'HEAD' : '--cached');
}

// The project's phases, by the H1 of each page under development/phases, the longest name first, so a name
// such as Pre-Alpha is read whole.
function phases() {
  const folder = `${posix.join(docs, PHASES_FOLDER)}/`;
  return git(['ls-files', '--', folder])
    .split('\n')
    .filter((path) => path.endsWith(MARKDOWN) && posix.basename(path) !== INDEX_PAGE)
    .map((path) => ({ path, name: textOf(path).match(TITLE)?.[1] }))
    .filter(({ name }) => name)
    .sort((first, second) => second.name.length - first.name.length);
}

// The page a link's address names, from the wiki's root or beside the page, with or without .md.
function linkedPage(address, page) {
  if (!address || /^[a-z][a-z0-9+.-]*:/i.test(address)) {
    return undefined;
  }
  const base = address.startsWith('/') ? posix.join(docs, address) : posix.join(posix.dirname(page), address);
  return base.endsWith(MARKDOWN) ? base : `${base}${MARKDOWN}`;
}

const phaseList = phases();
const phaseByPath = new Map(phaseList.map((phase) => [phase.path, phase.name]));
const phaseWord = (name) => new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`);

// The names of the knowledge pages, by their titles and Also called lines, that hold a phase's word and more.
let shared;
function sharedNames() {
  shared ??= git(['ls-files', '--', docs])
    .split('\n')
    .filter((path) => isKnowledgePage(path, docs, standards))
    .flatMap((path) => {
      const text = textOf(path);
      return [text.match(TITLE)?.[1], ...(text.match(ALIASES)?.[1].split(',') ?? [])];
    })
    .map((name) => name?.trim())
    .filter((name) => name && phaseList.some((phase) => phase.name !== name && phaseWord(phase.name).test(name)))
    .sort((first, second) => second.length - first.length);
  return shared;
}

// The phase a line names, or undefined. A phase's word in the name of a knowledge page is no phase, and neither is
// one in a longer capitalized name, which a heading in title case cannot show.
function namedPhase(line) {
  const keepsPhases = (whole, other) => (phaseList.some(({ name }) => name === other) ? whole : '');
  const names = (text) => phaseList.find(({ name }) => phaseWord(name).test(text));
  if (!names(line)) {
    return undefined;
  }
  let left = sharedNames().reduce((text, name) => text.replaceAll(name, ''), line);
  if (!HEADING.test(line)) {
    for (const { name } of phaseList) {
      const word = phaseWord(name).source;
      left = left
        .replace(new RegExp(`${word} (${CAPITALIZED})`, 'g'), keepsPhases)
        .replace(new RegExp(`(?<=[a-z,] )(${CAPITALIZED}) ${word}`, 'g'), keepsPhases);
    }
  }
  return names(left);
}

// A page with the text of every link to a page that is no phase blanked, its lines kept, and the line of
// every link to a phase's page.
function phaseReading(text, page) {
  const linkedPhases = [];
  const blanked = text.replace(ANY_LINK, (whole, words, address, offset) => {
    const phase = phaseByPath.get(linkedPage(address, page));
    if (phase) {
      linkedPhases.push([text.slice(0, offset).split('\n').length, phase]);
      return whole;
    }
    return `[${words.replace(/[^\n]/g, ' ')}]()`;
  });
  return { blanked, linkedPhases };
}

// The counts of a page's tables, each with what it counts: all rows of a table, and the rows that share a cell.
function countsOf(prose) {
  const counts = new Map();
  let rows = [];
  const settle = () => {
    const cells = rows.map((line) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim()));
    const body = cells.slice(cells[1]?.every((cell) => RULE_CELL.test(cell)) ? 2 : 0);
    const shared = Map.groupBy(body.flatMap((row) => row.map((cell, column) => `${column}|${cell}`)), (cell) => cell);
    for (const [cell, found] of shared) {
      const said = cell.slice(cell.indexOf("|") + 1);
      counts.set(found.length, said === "" ? "the rows with one cell empty" : `the rows that say "${said}"`);
    }
    counts.set(body.length, 'the rows of its table');
    rows = [];
  };
  for (const [, line] of [...prose, [0, '']]) {
    if (TABLE_ROW.test(line)) {
      rows.push(line);
    } else if (rows.length > 0) {
      settle();
    }
  }
  return counts;
}

const problems = [];
const warnings = [];
const pages = changes
  .map(({ path }) => path)
  .filter((path) => isDocsPage(path, docs) && !isUnread(path, docs));

for (const page of pages) {
  const text = textOf(page);
  const filed = filedDrafts(text);
  const added = new Set([...linesAdded(page, text)].filter((number) => !filed.has(number)));
  const prose = proseLines(text);
  const knowledge = isKnowledgePage(page, docs, standards);
  const raw = text.split('\n');
  const isStandard = page.startsWith(`${standards}/`);
  const bytes = Buffer.byteLength(text, 'utf8');
  if (!isStandard && (raw.length > MAX_LINES || bytes > MAX_BYTES)) {
    warnings.push(`${page}: holds ${raw.length} lines (${Math.round(bytes / 1024)} KB). Split a long active page into an overview and focused sibling sub-pages so sessions load only what they need (Docs Are Hierarchical, Explicit And Short)`);
  }
  const counts = countsOf(prose);
  for (const [number, line] of prose.filter(([number, line]) => counts.size > 0 && added.has(number) && !TABLE_ROW.test(line))) {
    const total = withoutAddresses(line).match(COUNT)?.find((count) => counts.has(Number(count)));
    if (total) {
      warnings.push(`${page}:${number}: ${total} is also the count of ${counts.get(Number(total))}. A total beside its rows stops every branch that changes a row. Take it out, and let whoever asks count the rows (A Page Holds No Total Of Its Own Rows)`);
    }
  }
  if (knowledge) {
    for (const [number, language] of shellFences(text)) {
      if (added.has(number)) {
        problems.push(`${page}:${number}: a knowledge page holds a ${language} block. Keep what the thing does on the page, and move the commands a build runs to a concern doc under the workspace docs, or leave them to the code ${WIRING}`);
      }
    }
  }
  for (const [number, line] of prose) {
    if (!added.has(number)) {
      continue;
    }
    const pointing = line.match(POINTING_LINK);
    if (pointing) {
      problems.push(`${page}:${number}: the link's text or caption "${pointing[1]}" opens with a pointing word. Name its target, such as Bulbs, never "its bulb" (Prose Style, References)`);
    }
    const opener = line.match(PRONOUN_OPENER);
    if (opener) {
      problems.push(`${page}:${number}: a sentence or an item opens with "${opener[1]}". Name the thing it stands for (Prose Style, References)`);
    }
    const item = line.match(LIST_ITEM);
    if (!isStandard && item) {
      const proseLength = item[2].replace(LINK, '$1').trim().length;
      if (proseLength > MAX_BULLET_CHARS) {
        problems.push(`${page}:${number}: a list item holds ${proseLength} characters of prose, past the ${MAX_BULLET_CHARS}-character cap. Split it into separate items or a short paragraph under a heading (Docs Are Hierarchical, Explicit And Short, Writing)`);
      }
    }
    if (!knowledge) {
      continue;
    }
    const seen = withoutAddresses(line);
    const work = seen.match(WORK_WORDS);
    if (work) {
      problems.push(`${page}:${number}: a knowledge page names "${work[1]}". State the product alone, and keep a build's facts on its page in the development docs (Docs State Knowledge, The Product Alone)`);
    }
    const open = seen.match(NOT_DECIDED);
    if (open) {
      problems.push(`${page}:${number}: a knowledge page says "${open[1]}". Keep the idea in the ideas dump or a ticket's Question, and write a point not decided yet as open (Docs State Knowledge, Decisions Alone)`);
    }
    const time = seen.match(TIME_WORDS);
    if (time) {
      problems.push(`${page}:${number}: a knowledge page says "${time[1]}", which leans on an earlier state. State what is true, without a date (Prose Style, References)`);
    }
    const wiring = wiringOf(raw[number - 1]);
    if (wiring) {
      problems.push(`${page}:${number}: a knowledge page ${wiring}. Keep what the thing does on the page, and move what a build runs and reads to a concern doc under the workspace docs, or leave it to the code ${WIRING}`);
    }
  }
  if (knowledge && phaseList.length > 0) {
    const { blanked, linkedPhases } = phaseReading(text, page);
    for (const [number, phase] of linkedPhases.filter(([number]) => added.has(number))) {
      problems.push(`${page}:${number}: a knowledge page links the phase ${phase}. State the product alone, and keep what the line says of the phase on the phase's page, no point cut (Docs State Knowledge, The Product Alone)`);
    }
    for (const [number, line] of proseLines(blanked)) {
      if (!added.has(number) || H1.test(line) || linkedPhases.some(([at]) => at === number)) {
        continue;
      }
      const named = namedPhase(line);
      if (named) {
        problems.push(`${page}:${number}: a knowledge page names the phase ${named.name}. State the product alone, and keep what the line says of the phase on the phase's page, no point cut. A name that shares the word is linked to its page (Docs State Knowledge, The Product Alone)`);
      }
    }
  }
  for (const list of lists(prose.filter(([, line]) => !HEADING.test(line)))) {
    if (!list.items.some(([number]) => added.has(number))) {
      continue;
    }
    const counts = new Map();
    for (const [number, text] of list.items) {
      const label = labelOf(text);
      if (label) {
        counts.set(label, [...(counts.get(label) ?? []), number]);
      }
    }
    for (const [label, numbers] of counts) {
      if (numbers.length >= SAME_LABELS) {
        problems.push(`${page}:${numbers.join(',')}: ${numbers.length} items open with the label "${label}:". Make "${label}" a heading with a short list under it (Docs Are Hierarchical, Explicit And Short, Writing)`);
      }
    }
  }
}

for (const warning of warnings) {
  console.error(`${NAME}: look at ${warning}`);
}
finish(NAME, problems);
if (worktree) {
  console.log(`${NAME}: read ${pages.length} changed page${pages.length === 1 ? '' : 's'} of the working tree, untracked included`);
}
