#!/usr/bin/env node
// Lesson: writes what a piece of work taught in one fixed form, and records what somebody else judged of it.
//
// usage: lesson.mjs write <page> --kind <kind> --by <name> --score <0-100> --happened <text> --cause <text>
//                                --question <question or "none: reason"> --better <text> --change <page, ticket or "none: reason">
//                                [--beyond <the rule without the project's names, or "no: reason">] [--correct]
//        lesson.mjs judge <page> --kind <kind> --by <name> --verdict <"kept: page, ticket or commit" or "dropped: reason"> [--filed <issue, draft or "no: reason">]
//        lesson.mjs file <page> --kind <kind> --by <name> --filed <issue, draft or "no: reason">
//        lesson.mjs beyond
//        lesson.mjs rotate [page]
//
// Run from the root of the project. The page is the lessons page, or a ticket with a Done part, whose "### Learned"
// heading is made when it is missing. A lesson is a heading with its kind and a line per part, "Judged: open" until it
// is judged. Writing a lesson takes away the judged ones of its kind, so a page holds what is open and the last lesson
// of each kind, and prints the one it replaces. With --correct its writer writes an open lesson again, in full. It
// refuses an empty part, a cause, a question or a change that is only a resolve to be careful, a question that asks
// nothing, a change that names no place, a judge who wrote the lesson, a kept verdict whose places have not changed
// since the day before the lesson or on the branch, and in a ticket a verdict that names a commit. A refusal changes
// nothing.
//
// Where coentrify.json says contributor: true, a lesson says whether it holds beyond the project. One that does is a
// signal for the source: "Filed: open" until "file" names its issue, judged or not, so the lessons themselves are the
// list of what is still to be filed, which "beyond" prints by kind. A lesson never waits: one case is enough, since
// only the source sees the cases of every project.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const TITLE = '# Lessons';
const LEARNED = '### Learned';
const DONE_PART = /^## Done\s*$/;
const AFTER_LEARNED = /^### Issue For Coentrify\s*$/;
const WORK_FOLDER = /(?:^|\/)development\//;
const SELF = 'node node_modules/coentrify/src/tools/scripts/lesson.mjs';
const RULE = '(Work Ends With A Look Back: The Lesson)';
const USAGE =
  'usage: lesson.mjs write <page> --kind <kind> --by <name> --score <0-100> --happened <text> --cause <text> --question <question or "none: reason"> --better <text> --change <page, ticket or "none: reason"> [--beyond <the rule without the project\'s names, or "no: reason">] [--correct]\n' +
  '       lesson.mjs judge <page> --kind <kind> --by <name> --verdict <"kept: page, ticket or commit" or "dropped: reason"> [--filed <issue, draft or "no: reason">]\n' +
  '       lesson.mjs file <page> --kind <kind> --by <name> --filed <issue, draft or "no: reason">\n' +
  '       lesson.mjs beyond\n' +
  '       lesson.mjs rotate [page]';
const PARTS = {
  write: ['kind', 'by', 'score', 'happened', 'cause', 'question', 'better', 'change'],
  judge: ['kind', 'by', 'verdict'],
  file: ['kind', 'by', 'filed'],
};
// The parts an action takes and does not ask of every project.
const OPTIONAL = { write: ['beyond'], judge: ['filed'], file: [] };
const BEYOND = 'beyond';
const ROTATE = 'rotate';
const CORRECT = 'correct';
const OPEN = '- Judged: open';
const JUDGED_LINE = /^- Judged: /;
const WRITTEN = /^- Written: (\d{4}-\d{2}-\d{2} \d{2}:\d{2}), by (.+)$/m;
const HEADING = /^#{1,6} /;
const SCORE = /^(?:100|[1-9]?\d)$/;
const REASON_WORDS = 4;
const NONE = /^none:\s*(.*)$/i;
const KEPT = /^kept:\s*(\S.*)$/i;
const DROPPED = /^dropped:\s*(.*)$/i;
const NO = /^no:\s*(.*)$/i;
const WAITS = /^waits:\s*(.*)$/i;
const BEYOND_LINE = /^- Beyond: (.+)$/m;
const FILED_LINE = /^- Filed: (.+)$/m;
const DROPPED_LINE = /^- Judged: dropped:/m;
const UNFILED = 'open';
const ISSUE = /https?:\/\/|#\d+\b/;
const RESOLVE = /\b(?:more careful|be careful|careful(?:ly)? next time|try harder|pay(?:ing)? (?:more |closer |better )?attention|remember to)\b/i;
// What names a place: a link, a path with a folder or an extension, or a ticket's id.
const PLACE = /\]\([^)]+\)|[\w.-]+\/[\w./-]+|[\w-]+\.(?:md|m?[jt]sx?|json|gd|py|ya?ml|css|scss|html)\b|\b[A-Z]{2,}-\d+\b/;
// A file or a folder a verdict names, by a link's address, a path or a file's name.
const NAMED = /\]\(([^)#\s]+)[^)]*\)|((?:[\w.-]+\/)+[\w.-]*|[\w-]+\.(?:md|m?[jt]sx?|json|gd|py|ya?ml|css|scss|html)\b)/g;
const FILED = /https?:\/\/|#\d+\b|\b[A-Z]{2,}-\d+\b/;
const DAY = 24 * 60 * 60 * 1000;
const TRUNK = 'main';
const AUTOMATIC = 'automatic';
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
    const options = Object.fromEntries([...PARTS[action], ...OPTIONAL[action]].map((name) => [name, { type: 'string' }]));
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

const settings = () => (existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {});

const beyondOf = ({ body }) => body.match(BEYOND_LINE)?.[1] ?? '';
const filedOf = ({ body }) => body.match(FILED_LINE)?.[1] ?? '';
const isForOthers = (rule) => Boolean(rule) && !NO.test(rule);

// Whether a lesson holds for other projects and no issue, draft or reason says where it went. One its judge dropped
// is off the list, and one an older version left waiting is still on it.
const isUnfiled = (lesson) => isForOthers(beyondOf(lesson)) && !DROPPED_LINE.test(lesson.body) && (filedOf(lesson) === '' || filedOf(lesson) === UNFILED || WAITS.test(filedOf(lesson)));

// Where a lesson that holds beyond the project went: an issue, a reason, or its draft where the director looks first.
function refuseUnfiled(filed) {
  if (WAITS.test(filed)) {
    refuse('a lesson never waits, since nobody asks again. One case is enough: file it as a signal, and the source, which sees the cases of every project, says whether it needs a second one.');
  }
  const reason = filed.match(NO);
  if (reason !== null ? words(reason[1]) >= REASON_WORDS : ISSUE.test(filed)) {
    return;
  }
  if (settings().filing === AUTOMATIC) {
    refuse('--filed names the issue, by its link or its number, or says "no:" with a reason. "filing" is "automatic" in coentrify.json, so nothing is left to wait for.');
  }
  if (reason !== null || (!FILED.test(filed) && !PLACE.test(filed))) {
    refuse('--filed names the issue or its draft, or says "no:" with a reason.');
  }
}

function write({ page, given, correct }) {
  const { kind, by, score, happened, cause, question, better, change, beyond } = given;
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
  if (beyond ? words(beyond.match(NO)?.[1] ?? beyond) < REASON_WORDS : settings().contributor === true) {
    refuse('--beyond states the rule another project would need, in a sentence without this project\'s names, or says "no:" with its reason.');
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
  const replaced = correct ? [open] : before.filter((lesson) => !isUnfiled(lesson));
  const filed = isForOthers(beyond) && settings().contributor === true ? (correct && filedOf(open)) || UNFILED : '';
  for (const { start, end } of replaced.toReversed()) {
    lines.splice(start, end - start);
  }
  const { to, mark } = area(lines);
  const now = new Date();
  const pad = (number) => String(number).padStart(2, '0');
  const moment = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const block = [`${mark}${kind}`, '', `- Written: ${moment}, by ${by}`, `- Score: ${score}`, `- Happened: ${happened}`, `- Cause: ${cause}`, `- Question: ${question}`, `- Ten higher: ${better}`, `- Change: ${change}`, ...(beyond ? [`- Beyond: ${beyond}`] : []), OPEN, ...(filed ? [`- Filed: ${filed}`] : [])];
  const head = lines.slice(0, to).join('\n').replace(/\n*$/, '');
  const tail = lines.slice(to).join('\n').replace(/^\n*/, '').replace(/\n*$/, '');
  mkdirSync(dirname(page), { recursive: true });
  writeFileSync(page, `${head}\n\n${block.join('\n')}\n${tail === '' ? '' : `\n${tail}\n`}`);
  for (const lesson of replaced) {
    console.log(`lesson: ${correct ? 'corrected, the one before read' : `the last one on ${kind} was, so ask whether its change was too weak`}:\n${lesson.body}\n`);
  }
  console.log(`lesson: written in ${page}. Somebody other than ${by} judges it: the conductor, or a fresh agent for the conductor's own, and makes the change before keeping it.`);
  if (filed === UNFILED) {
    console.log(
      `lesson: it holds for other projects too. ${settings().filing === AUTOMATIC ? 'File it now as an issue' : "Draft it now, for the director's look"}, a signal for the source with its one case, and go on with the work: ` +
        `${SELF} file ${page} --kind "${kind}" --by "${by}" --filed "<its ${settings().filing === AUTOMATIC ? 'issue' : 'draft or its issue'}>". ` +
        `Until then it stands on the list that ${SELF} beyond prints (Work Ends With A Look Back: Beyond The Project).`,
    );
  }
}

// The files changed in the working tree, on the branch, or in a commit since a day before the lesson was written, or
// undefined outside a repository.
function changedSince(at) {
  const git = (...args) => spawnSync('git', ['-c', 'core.quotepath=false', ...args], { encoding: 'utf8' });
  if (git('rev-parse', '--git-dir').status !== 0) {
    return undefined;
  }
  const since = new Date(Date.parse(at.replace(' ', 'T')) - DAY).toISOString();
  const trunk = settings().trunk ?? TRUNK;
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
  const { kind, by, verdict, filed } = given;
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
  if (filed && isForOthers(beyondOf(lesson))) {
    refuseUnfiled(filed);
  }
  const lines = text.split('\n');
  lines.splice(lines.indexOf(OPEN, lesson.start), 1, `- Judged: ${verdict}, by ${by}`);
  if (filed && isForOthers(beyondOf(lesson))) {
    setFiled(lines, lesson, filed);
  }
  writeFileSync(page, lines.join('\n'));
  console.log(`lesson: judged in ${page}.`);
}

// Writes where a lesson went into its Filed line, made under its verdict when it is missing, and after the lesson's
// last line where it holds no verdict either, such as one written by hand.
function setFiled(lines, { start, end }, filed) {
  const within = (holds) => lines.findIndex((line, index) => index > start && index < end && holds(line));
  const at = within((line) => FILED_LINE.test(line));
  if (at !== -1) {
    lines[at] = `- Filed: ${filed}`;
    return;
  }
  const judged = within((line) => JUDGED_LINE.test(line));
  const last = lines.findLastIndex((line, index) => index < end && line.trim() !== '');
  lines.splice((judged === -1 ? last : judged) + 1, 0, `- Filed: ${filed}`);
}

// The lessons for other projects on the lessons page and in every ticket, each with its page, the dropped ones apart.
function lessonsForOthers() {
  const docs = settings().folders?.docs ?? 'docs';
  const work = `${docs}/development`;
  const tickets = existsSync(work) ? readdirSync(work, { recursive: true }).filter((name) => name.endsWith('.md')).map((name) => join(work, name)) : [];
  return [`${docs}/records/lessons.md`, ...tickets.sort()]
    .filter((page) => existsSync(page))
    .flatMap((page) => lessons(readFileSync(page, 'utf8')).map((lesson) => ({ ...lesson, page })))
    .filter((lesson) => isForOthers(beyondOf(lesson)) && !DROPPED_LINE.test(lesson.body));
}

// The list of what is still to be filed.
export const unfiledLessons = () => lessonsForOthers().filter(isUnfiled);

// Takes a lesson off the list, once it is filed or found to hold for the project alone.
function file({ page, given }) {
  const { kind, filed } = given;
  const text = existsSync(page) ? readFileSync(page, 'utf8') : '';
  const lesson = lessons(text).find((one) => same(one.kind, kind) && isUnfiled(one));
  if (lesson === undefined) {
    refuse(`${page} holds no lesson on ${kind} that is still to be filed.`);
  }
  refuseUnfiled(filed);
  const lines = text.split('\n');
  setFiled(lines, lesson, filed);
  writeFileSync(page, lines.join('\n'));
  console.log(`lesson: filed in ${page}.`);
}

// Prints the list by kind, with the counts.
function listBeyond() {
  const all = lessonsForOthers();
  const open = all.filter(isUnfiled);
  console.log(`lesson: ${all.length} for other projects, ${all.filter((lesson) => ISSUE.test(filedOf(lesson))).length} filed, ${open.length} to file`);
  for (const [kind, ones] of Map.groupBy(open, (lesson) => lesson.kind)) {
    console.log(`\n${kind}: ${ones.length}`);
    ones.forEach((lesson) => console.log(`- ${lesson.page}: ${beyondOf(lesson)}`));
  }
}

// Moves settled lessons from earlier calendar months out of the active lessons page into monthly archive files,
// keeping open lessons, unfiled lessons and lessons of the current month in place.
function rotate(page) {
  const target = page ?? `${settings().folders?.docs ?? 'docs'}/records/lessons.md`;
  if (!existsSync(target)) {
    console.log(`lesson: nothing to rotate in ${target}`);
    return;
  }
  const text = readFileSync(target, 'utf8');
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const due = lessons(text).filter((lesson) => !lesson.open && !isUnfiled(lesson) && lesson.at.slice(0, 7) < currentMonth);
  if (due.length === 0) {
    console.log(`lesson: nothing to rotate in ${target}`);
    return;
  }
  const lines = text.split('\n');
  for (const { start, end } of due.toReversed()) {
    lines.splice(start, end - start);
  }
  const remaining = `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
  writeFileSync(target, remaining);
  const archiveDir = join(dirname(target), 'archive');
  mkdirSync(archiveDir, { recursive: true });
  const written = [];
  for (const [month, group] of Map.groupBy(due, (lesson) => lesson.at.slice(0, 7))) {
    const file = join(archiveDir, `lessons-${month}.md`);
    const existing = existsSync(file) ? readFileSync(file, 'utf8').trimEnd() : `# Lessons - ${month}`;
    const appended = group.map((lesson) => lesson.body).join('\n\n');
    writeFileSync(file, `${existing}\n\n${appended}\n`);
    written.push(file);
  }
  console.log(`lesson: rotated ${due.length} ${due.length === 1 ? 'lesson' : 'lessons'} from ${target} into ${written.sort().join(', ')}`);
}

if (isEntryPoint(import.meta.url)) {
  const action = process.argv[2];
  if (action === BEYOND && process.argv.length === 3) {
    listBeyond();
    throw new Exit(0);
  }
  if (action === ROTATE && process.argv.length <= 4) {
    rotate(process.argv[3]);
    throw new Exit(0);
  }
  if (!Object.hasOwn(PARTS, action ?? '')) {
    console.error(`lesson: ${USAGE}`);
    throw new Exit(2);
  }
  ({ write, judge, file })[action](read(action));
}
