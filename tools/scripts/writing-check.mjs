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
import { addedLines, finish, isDocsPage, isKnowledgePage, isUnread, project, proseLines, stagedChanges, stagedText, withoutAddresses } from './docs-checks.mjs';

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
