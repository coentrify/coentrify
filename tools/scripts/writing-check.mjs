#!/usr/bin/env node
// The Writing Check: holds the shape of what a commit adds to the docs, on the lines it adds alone, so an
// older page passes until a line of it is touched. The records and the archive stay out.
//
// usage: writing-check.mjs
//
// Run from the root of the project, as a step of the pre-commit hook. The docs folder comes from
// coentrify.json. It refuses, naming the page, the line and the text:
// - a link's text or an image's caption that opens with a pronoun or a pointing word
// - a list item, a caption or a sentence that opens with a personal pronoun
// - a list a commit adds a line to, in which three or more items at one indent open with the same label
// - on a knowledge page, a word of the work, an idea marked not decided, or a word that leans on an earlier
//   state, outside code and link addresses
// - on a knowledge page, one of the project's phases by its name, the H1 of each page under
//   development/phases, read in its own case, or a link to a phase's page. A page's own H1 and the text of a
//   link to any other page pass
import { posix } from 'node:path';
import { addedLines, finish, git, isDocsPage, isKnowledgePage, isUnread, project, proseLines, stagedChanges, stagedText, withoutAddresses } from './docs-checks.mjs';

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
const ANY_LINK = /\[([^\]]*)\]\(([^)\s#]*)[^)]*\)/g;
const MARKDOWN = '.md';
const DRAFT_HEADING = /^#{1,6}\s+Issue For Coentrify\s*$/;
const SECTION_END = /^#{1,3}\s/;
const FILED = /^\W*Filed\b/;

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

const { docs, standards } = project();

// The project's phases, by the H1 of each page under development/phases, the longest name first, so a name
// such as Pre-Alpha is read whole.
function phases() {
  const folder = `${posix.join(docs, PHASES_FOLDER)}/`;
  return git(['ls-files', '--', folder])
    .split('\n')
    .filter((path) => path.endsWith(MARKDOWN) && posix.basename(path) !== INDEX_PAGE)
    .map((path) => ({ path, name: stagedText(path).match(TITLE)?.[1] }))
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
const problems = [];
const pages = stagedChanges()
  .map(({ path }) => path)
  .filter((path) => isDocsPage(path, docs) && !isUnread(path, docs));

for (const page of pages) {
  const text = stagedText(page);
  const filed = filedDrafts(text);
  const added = new Set([...addedLines(page)].filter((number) => !filed.has(number)));
  const prose = proseLines(text);
  const knowledge = isKnowledgePage(page, docs, standards);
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
      const named = phaseList.find(({ name }) => phaseWord(name).test(line));
      if (named) {
        problems.push(`${page}:${number}: a knowledge page names the phase ${named.name}. State the product alone, and keep what the line says of the phase on the phase's page, no point cut (Docs State Knowledge, The Product Alone)`);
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

finish(NAME, problems);
