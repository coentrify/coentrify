#!/usr/bin/env node
// Lesson: writes what a piece of work taught in one fixed form, and records what somebody else judged of it.
//
// usage: lesson.mjs write <page> --kind <kind> --by <name> --score <0-100> --happened <text> --cause <text>
//                                --question <question or "none: reason"> --better <text> --change <page, ticket or "none: reason"> [--correct]
//        lesson.mjs judge <page> --kind <kind> --by <name> --verdict <"kept: page, ticket or commit" or "dropped: reason">
//
// Run from the root of the project. The page is the lessons page, or a ticket with a Done part, whose "### Learned"
// heading is made when it is missing. A lesson
// is a heading with its kind and a line per part, its last one "Judged: open" until it is judged. Writing a lesson
// takes away the judged ones of its kind, so a page holds what is open and the last lesson of each kind, and prints
// the one it replaces. With --correct its writer writes an open lesson again, in full. It refuses an empty part, a cause, a question or a change that is only a resolve to be careful, a
// question that asks nothing, a change that names no place, a judge who wrote the lesson, a kept verdict whose places
// have not changed since the day before the lesson or on the branch, and in a ticket a verdict that names a commit. A refusal changes nothing.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const TITLE = '# Lessons';
const LEARNED = '### Learned';
const DONE_PART = /^## Done\s*$/;
const AFTER_LEARNED = /^### Issue For Coentrify\s*$/;
const WORK_FOLDER = /(?:^|\/)development\//;
const RULE = '(Work Ends With A Look Back: The Lesson)';
const USAGE =
  'usage: lesson.mjs write <page> --kind <kind> --by <name> --score <0-100> --happened <text> --cause <text> --question <question or "none: reason"> --better <text> --change <page, ticket or "none: reason"> [--correct]\n' +
  '       lesson.mjs judge <page> --kind <kind> --by <name> --verdict <"kept: page, ticket or commit" or "dropped: reason">';
const PARTS = {
  write: ['kind', 'by', 'score', 'happened', 'cause', 'question', 'better', 'change'],
  judge: ['kind', 'by', 'verdict'],
};
const CORRECT = 'correct';
const OPEN = '- Judged: open';
const WRITTEN = /^- Written: (\d{4}-\d{2}-\d{2} \d{2}:\d{2}), by (.+)$/m;
const HEADING = /^#{1,6} /;
const SCORE = /^(?:100|[1-9]?\d)$/;
const REASON_WORDS = 4;
const NONE = /^none:\s*(.*)$/i;
const KEPT = /^kept:\s*(\S.*)$/i;
const DROPPED = /^dropped:\s*(.*)$/i;
const RESOLVE = /\b(?:more careful|be careful|careful(?:ly)? next time|try harder|pay(?:ing)? (?:more |closer |better )?attention|remember to)\b/i;
// What names a place: a link, a path with a folder or an extension, or a ticket's id.
const PLACE = /\]\([^)]+\)|[\w.-]+\/[\w./-]+|[\w-]+\.(?:md|m?[jt]sx?|json|gd|py|ya?ml|css|scss|html)\b|\b[A-Z]{2,}-\d+\b/;
// A file or a folder a verdict names, by a link's address, a path or a file's name.
const NAMED = /\]\(([^)#\s]+)[^)]*\)|((?:[\w.-]+\/)+[\w.-]*|[\w-]+\.(?:md|m?[jt]sx?|json|gd|py|ya?ml|css|scss|html)\b)/g;
const FILED = /https?:\/\/|#\d+\b|\b[A-Z]{2,}-\d+\b/;
const DAY = 24 * 60 * 60 * 1000;
const TRUNK = 'main';
const COMMIT = /\b[0-9a-f]{7,40}\b/;

// What the script prints once it wrote or judged a lesson, which the Lesson Check reads in the transcript.
export const DONE = /^lesson: (?:written|judged) in /m;

const words = (text) => text.split(/\s+/).filter(Boolean).length;

function refuse(message) {
  console.error(`lesson: ${message} ${RULE}`);
  throw new Exit(1);
}

// The lines a page's lessons stand in and the marks of their headings: a ticket's Learned part, or the whole page.
function area(lines) {
  const learned = lines.indexOf(LEARNED);
  if (learned === -1) {
    return { from: 0, to: lines.length, mark: '## ' };
  }
  const next = lines.findIndex((line, index) => index > learned && /^#{1,3} /.test(line));
  return { from: learned + 1, to: next === -1 ? lines.length : next, mark: '#### ' };
}

// The lessons of a page, each with its kind, its lines' range, when it was written, by whom, and whether it is open.
export function lessons(text) {
  const lines = text.split('\n');
  const { from, to, mark } = area(lines);
  const found = [];
  for (let start = from; start < to; start += 1) {
    if (lines[start].startsWith(mark)) {
      const next = lines.findIndex((line, index) => index > start && HEADING.test(line));
      const end = next === -1 ? to : Math.min(next, to);
      const body = lines.slice(start, end);
      const written = body.join('\n').match(WRITTEN);
      if (written !== null) {
        found.push({ kind: lines[start].slice(mark.length).trim(), start, end, at: written[1], by: written[2].trim(), open: body.includes(OPEN), body: body.join('\n').trim() });
      }
    }
  }
  return found;
}

const isTicket = (text) => text.split('\n').includes(LEARNED);
// A hash with a letter and a digit among its hex, outside a path, a file name or an id.
const hasCommit = (text) => (text.match(/(?<![\w./-])[0-9a-f]{7,40}(?![\w/-]|\.\w)/g) ?? []).some((token) => /[a-f]/.test(token) && /\d/.test(token));
const same = (one, other) => one.toLowerCase() === other.toLowerCase();

// The text of a ticket with its Learned part, made at the end of the Done part when it is missing. A page in the
// development docs with no Done part refuses, and any other page stays as it is.
function withLearned(text, page) {
  const lines = text.split('\n');
  if (lines.includes(LEARNED)) {
    return text;
  }
  const done = lines.findIndex((line) => DONE_PART.test(line));
  if (done === -1) {
    if (WORK_FOLDER.test(page)) {
      refuse(`${page} holds no Done part. Write it first, under "## Done" with "${LEARNED}".`);
    }
    return text;
  }
  const next = lines.findIndex((line, index) => index > done && (/^#{1,2} /.test(line) || AFTER_LEARNED.test(line)));
  const at = next === -1 ? lines.length : next;
  const head = lines.slice(0, at).join('\n').replace(/\n*$/, '');
  return `${head}\n\n${LEARNED}\n${next === -1 ? '' : `\n${lines.slice(at).join('\n')}`}`;
}

function read(action) {
  let parsed;
  try {
    const options = Object.fromEntries(PARTS[action].map((name) => [name, { type: 'string' }]));
    if (action === 'write') {
      options[CORRECT] = { type: 'boolean' };
    }
    parsed = parseArgs({ args: process.argv.slice(3), options, allowPositionals: true });
  } catch (error) {
    console.error(`lesson: ${error.message}\n${USAGE}`);
    throw new Exit(2);
  }
  const { [CORRECT]: correct = false, ...values } = parsed.values;
  const { positionals } = parsed;
  if (positionals.length !== 1) {
    console.error(`lesson: ${USAGE}`);
    throw new Exit(2);
  }
  const given = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.replace(/\s+/g, ' ').trim()]));
  const missing = PARTS[action].filter((name) => !given[name]);
  if (missing.length > 0) {
    refuse(`${missing.map((name) => `--${name}`).join(', ')} ${missing.length === 1 ? 'is' : 'are'} empty. A lesson answers every part.`);
  }
  return { page: positionals[0], given, correct };
}

function write({ page, given, correct }) {
  const { kind, by, score, happened, cause, question, better, change } = given;
  if (!SCORE.test(score)) {
    refuse('--score is a whole number from 0 to 100.');
  }
  if ([cause, question, change].some((part) => RESOLVE.test(part))) {
    refuse('a resolve to be careful changes nothing. Name what was missing, and what would have caught it whoever had done the work.');
  }
  const unasked = question.match(NONE);
  if (unasked === null ? !question.endsWith('?') : words(unasked[1]) < REASON_WORDS) {
    refuse('--question is the question that would have shown the fault before the first try, ending in "?", or says "none:" with its reason.');
  }
  const none = change.match(NONE);
  if (none === null ? !PLACE.test(change) : words(none[1]) < REASON_WORDS) {
    refuse('--change names the page, check or ticket the next agent reads, or says "none:" with its reason.');
  }
  const text = withLearned(existsSync(page) ? readFileSync(page, 'utf8') : `${TITLE}\n`, page);
  const before = lessons(text).filter((lesson) => same(lesson.kind, kind));
  const open = before.find((lesson) => lesson.open);
  if (correct && (open === undefined || !same(open.by, by))) {
    refuse(`${page} holds no open lesson on ${kind} by ${by}. Only its writer corrects a lesson, and only until it is judged.`);
  }
  if (!correct && open !== undefined) {
    refuse(`a lesson on ${kind} is still open. Have it judged first, or name this one's kind closer. Its writer corrects it with --${CORRECT}.`);
  }
  const lines = text.split('\n');
  for (const { start, end } of before.toReversed()) {
    lines.splice(start, end - start);
  }
  const { to, mark } = area(lines);
  const now = new Date();
  const pad = (number) => String(number).padStart(2, '0');
  const moment = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const block = [`${mark}${kind}`, '', `- Written: ${moment}, by ${by}`, `- Score: ${score}`, `- Happened: ${happened}`, `- Cause: ${cause}`, `- Question: ${question}`, `- Ten higher: ${better}`, `- Change: ${change}`, OPEN];
  const head = lines.slice(0, to).join('\n').replace(/\n*$/, '');
  const tail = lines.slice(to).join('\n').replace(/^\n*/, '').replace(/\n*$/, '');
  mkdirSync(dirname(page), { recursive: true });
  writeFileSync(page, `${head}\n\n${block.join('\n')}\n${tail === '' ? '' : `\n${tail}\n`}`);
  for (const lesson of before) {
    console.log(`lesson: ${correct ? 'corrected, the one before read' : `the last one on ${kind} was, so ask whether its change was too weak`}:\n${lesson.body}\n`);
  }
  console.log(`lesson: written in ${page}. Somebody other than ${by} judges it: the conductor, or a fresh agent for the conductor's own, and makes the change before keeping it.`);
}

// The files changed in the working tree, on the branch, or in a commit since a day before the lesson was written, or
// undefined outside a repository.
function changedSince(at) {
  const git = (...args) => spawnSync('git', ['-c', 'core.quotepath=false', ...args], { encoding: 'utf8' });
  if (git('rev-parse', '--git-dir').status !== 0) {
    return undefined;
  }
  const since = new Date(Date.parse(at.replace(' ', 'T')) - DAY).toISOString();
  const trunk = existsSync('coentrify.json') ? (JSON.parse(readFileSync('coentrify.json', 'utf8')).trunk ?? TRUNK) : TRUNK;
  const log = ['log', '-m', '--first-parent', '--name-only', '--format='];
  return [
    git('ls-files', '--modified', '--others', '--exclude-standard'),
    git('diff', '--cached', '--name-only'),
    git(...log, `--since=${since}`, 'HEAD'),
    git(...log, `${trunk}..HEAD`),
  ].flatMap(({ status, stdout }) => (status === 0 ? stdout.split('\n').filter(Boolean) : []));
}

// The files and folders a verdict names, when none of them changed. A verdict that names a ticket, an issue or a
// commit has its change there, and one whose place changed holds.
function unchanged(verdict, lesson, page) {
  if (FILED.test(verdict) || hasCommit(verdict)) {
    return [];
  }
  const named = [...verdict.matchAll(NAMED)].map((match) => (match[1] ?? match[2]).replace(/^(?:\.{0,2}\/)+/, '').replace(/[./]+$/, '')).filter(Boolean);
  const changed = named.length === 0 ? undefined : changedSince(lesson.at);
  if (changed === undefined) {
    return [];
  }
  const holds = (name) => changed.some((path) => path !== page && [`/${path}/`, `/${path.replace(/\.md$/, '')}/`].some((whole) => whole.includes(`/${name}/`)));
  return named.some(holds) ? [] : named;
}

function judge({ page, given }) {
  const { kind, by, verdict } = given;
  const text = existsSync(page) ? readFileSync(page, 'utf8') : '';
  const lesson = lessons(text).find((one) => one.open && same(one.kind, kind));
  if (lesson === undefined) {
    refuse(`${page} holds no open lesson on ${kind}.`);
  }
  if (same(lesson.by, by)) {
    refuse(`${by} wrote this lesson. Whoever learned it never judges it.`);
  }
  const kept = verdict.match(KEPT);
  const dropped = verdict.match(DROPPED);
  if (kept === null ? dropped === null || words(dropped[1]) < REASON_WORDS : !PLACE.test(kept[1]) && !COMMIT.test(kept[1])) {
    refuse('--verdict reads "kept:" with the page or the commit of the change, or "dropped:" with its reason.');
  }
  if (kept !== null && isTicket(text) && hasCommit(kept[1])) {
    refuse('a ticket names no commit. The verdict names the page or the ticket that changed.');
  }
  const still = kept === null ? [] : unchanged(kept[1], lesson, page);
  if (still.length > 0) {
    refuse(`${still.join(', ')} ${still.length === 1 ? 'has' : 'have'} not changed since the lesson, so the change is a proposal still. Make the change first, or file it as a ticket and name the ticket.`);
  }
  const lines = text.split('\n');
  lines[lines.indexOf(OPEN, lesson.start)] = `- Judged: ${verdict}, by ${by}`;
  writeFileSync(page, lines.join('\n'));
  console.log(`lesson: judged in ${page}.`);
}

if (isEntryPoint(import.meta.url)) {
  const action = process.argv[2];
  if (!Object.hasOwn(PARTS, action ?? '')) {
    console.error(`lesson: ${USAGE}`);
    throw new Exit(2);
  }
  (action === 'write' ? write : judge)(read(action));
}
