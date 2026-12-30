#!/usr/bin/env node
// The Lesson Check: asks once what slipped through after work has landed, as a Claude Code Stop hook.
//
// usage: lesson-check.mjs, with the hook's JSON on standard input
//
// Landed work is what the session's folder committed, merged or picked by its own reflog and what the trunk has gained
// since the last question, or a pull request the agent merged. The trunk is the branch `trunk` names in coentrify.json,
// here or on a remote. Where that work changes a file other than a page of the docs, or changes such a page outside the
// records and the development docs after more failed calls than usual, the hook refuses once with exit 2 and asks what
// went wrong that no step caught, beside what code counted: the director's messages and the tool calls that failed.
// A lesson the Lesson script wrote or judged answers for the work before it. No other answer is asked for or kept.
//
// The moment of the last question, where the trunk stood then and the failed calls of the latest stretches stand in
// coentrify-look-back in the checkout's own git folder, so each landing is asked about once.
//
// In a session that committed work the hook also refuses while a lesson waits more than a day to be judged. In a
// contributor project it names the lessons for other projects that are still to be filed: beside the question after a
// landing, and from the day after they were written at the end of every turn. A turn a stop hook already refused
// passes.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { asHook } from './as-hook.mjs';
import { git, isEntryPoint, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { DONE, lessons, unfiledLessons } from './lesson.mjs';
import { programWords, simpleCommands } from './shell-words.mjs';
import { entriesFromEnd, firstEntry, textOf } from './transcript.mjs';

const SOURCE = join('node_modules', 'coentrify', 'src');
const STANDARDS = `${SOURCE}/standards/behavior`;
const HUMAN = 'human';
const TURNS = ['user', 'assistant'];
const RECORDS = ['records', 'development'];
const SECOND = 1000;
const DAY = 24 * 60 * 60 * SECOND;
const PAGE = 'records/lessons.md';
const SCRIPT = `node ${SOURCE}/tools/scripts/lesson.mjs`;
const RECORD = 'coentrify-look-back';
const REVIEW = 'review';
const NAMED_AT_MOST = 10;
// A call of the script by its name, or through a package script, whose output tells whether it was the Lesson script.
const CALL = /lesson\.mjs|\b(?:npm|pnpm|yarn|bun)\b/;
const GITHUB = /\bgh\b/;
const MERGE_TOOL = /merge_pull_request$/;
const MERGE_ADDRESS = /\/pulls\/\d+\/merge$/;
const PUT = /^(?:-X|--method=)?PUT$/;
const STRETCHES_FOR_USUAL = 3;
const STRETCHES_KEPT = 9;
const REFLOG_LINE = /^\S+@\{(\d+)\} (\S+) (.*)$/;
const OWN_WORK = /^(?:commit|merge|cherry-pick|revert)\b|\(pick\):/;
const MERGE = /^(?:merge\b|commit \(merge\))/;
const ENTRY = '\u0001';
const REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;

function parts(entry) {
  const content = entry.message?.content;
  return typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content.filter(Boolean) : [];
}

// Whether an entry is a message of the director's, with words of its own.
const isMessage = (entry) => entry.type === 'user' && entry.isMeta !== true && entry.origin?.kind === HUMAN && textOf(entry).replace(REMINDER, '').trim() !== '';

const said = (part) => (typeof part.content === 'string' ? part.content : (part.content ?? []).map((piece) => piece?.text ?? '').join('\n'));

// Whether a command merges a pull request, whose commit is then made on the server. Only what the command runs counts,
// so a text that names the merge, such as a script written to a file, is none.
function mergesRequest(command) {
  return (
    GITHUB.test(command) &&
    simpleCommands(command)
      .map(programWords)
      .some(([program, area, ...rest]) => program?.split('/').at(-1) === 'gh' && (area === 'pr' ? rest[0] === 'merge' : area === 'api' && rest.some((word) => PUT.test(word)) && rest.some((word) => MERGE_ADDRESS.test(word))))
  );
}

// What the transcript tells of the turns after a moment: the last entry's time, the last lesson's, whether a pull
// request was merged after that lesson, and the failed calls and the messages after it, the failed ones before it
// apart. The entries come the latest first, so a call is met after its result.
export function stretch(entries, after) {
  const told = { end: undefined, lesson: undefined, merged: false, failed: 0, messages: 0, before: 0 };
  const passed = new Map();
  for (const entry of entries) {
    if (TURNS.includes(entry.type) && Date.parse(entry.timestamp) <= after) {
      break;
    }
    told.end ??= entry.timestamp;
    const failed = parts(entry).filter((part) => part.type === 'tool_result' && part.is_error === true).length;
    if (told.lesson === undefined) {
      told.failed += failed;
      told.messages += isMessage(entry) ? 1 : 0;
    } else {
      told.before += failed;
    }
    for (const part of parts(entry)) {
      if (part.type === 'tool_result' && part.is_error !== true) {
        passed.set(part.tool_use_id, { at: entry.timestamp, isLesson: DONE.test(said(part)) });
      } else if (part.type === 'tool_use' && passed.has(part.id) && told.lesson === undefined) {
        const command = String(part.input?.command ?? '');
        const { at, isLesson } = passed.get(part.id);
        if (isLesson && CALL.test(command)) {
          told.lesson = at;
        }
        told.merged ||= mergesRequest(command) || MERGE_TOOL.test(part.name ?? '');
      }
    }
  }
  return told;
}

// The commits the trunk stands at, here and on each remote, or the checked out commit where no trunk is found.
function trunkTips(trunk) {
  const tips = git(['for-each-ref', '--format=%(objectname)', `refs/heads/${trunk}`, `refs/remotes/*/${trunk}`]).split('\n').filter(Boolean);
  return tips.length > 0 ? [...new Set(tips)] : [git(['rev-parse', 'HEAD']).trim()];
}

const isThere = (commit) => spawnSync('git', ['cat-file', '-e', `${commit}^{commit}`]).status === 0;

// What the last question left behind, or undefined where there is none to go on from.
function lastQuestion(file) {
  if (!existsSync(file)) {
    return undefined;
  }
  try {
    const { trunk, at, failed } = JSON.parse(readFileSync(file, 'utf8'));
    return trunk.every(isThere) && !Number.isNaN(Date.parse(at)) && Array.isArray(failed) ? { trunk, at, failed } : undefined;
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) {
      return undefined;
    }
    throw error;
  }
}

// The commits, merges and picks this folder made, the latest first. Moving on to what the trunk holds is none.
function ownWork(trunk) {
  const lines = git(['log', '-g', '--date=unix', '--format=%gd %H %gs', 'HEAD']).split('\n').map((line) => line.match(REFLOG_LINE)).filter(Boolean);
  const isCatchUp = (action) => action.startsWith('merge ') && action.endsWith(': Fast-forward') && action.slice('merge '.length, -': Fast-forward'.length).split('/').at(-1) === trunk;
  return lines
    .map(([, seconds, commit, action], index) => ({ at: Number(seconds) * SECOND, commit, action, from: lines[index + 1]?.[2] }))
    .filter(({ action }) => OWN_WORK.test(action) && !isCatchUp(action));
}

// The files each commit, merge or pick changed, by its commit, apart from the records and the development docs. Git
// answers for all of them in one call. A merge is read against what stood here before it, so it counts all it brought.
function filesOf(works, docs) {
  const input = works.map(({ commit, action, from }) => `${commit}${MERGE.test(action) && from !== undefined ? ` ${from}` : ''}\n`).join('');
  const { status, stdout, stderr } = spawnSync('git', ['diff-tree', '--stdin', '-r', '-m', '--root', '--name-only', '--no-renames', '-z', `--format=${ENTRY}%H%x00`], { input, encoding: 'utf8', maxBuffer: Infinity });
  if (status !== 0) {
    throw new Error(`git diff-tree: ${stderr}`);
  }
  const files = new Map(works.map(({ commit }) => [commit, []]));
  for (const entry of stdout.split(ENTRY).slice(1)) {
    const [commit, ...paths] = entry.split('\0');
    files.get(commit).push(...paths.map((path) => path.replace(/^\n/, '')).filter((path) => path !== '' && !RECORDS.some((folder) => path.startsWith(`${docs}/${folder}/`))));
  }
  return files;
}

// The middle number of failed calls in the latest stretches, or undefined while they are few.
function usual(counts) {
  return counts.length < STRETCHES_FOR_USUAL ? undefined : counts.toSorted((one, other) => one - other)[Math.floor(counts.length / 2)];
}

const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;
const isOld = ({ at }) => Date.now() - Date.parse(at.replace(' ', 'T')) > DAY;
const isFromAnotherDay = ({ at }) => new Date(at.replace(' ', 'T')).toDateString() !== new Date().toDateString();

function named(names) {
  const rest = names.length - NAMED_AT_MOST;
  return `${names.slice(0, NAMED_AT_MOST).join(', ')}${rest > 0 ? ` and ${rest} more` : ''}`;
}

function question({ commits, merged, told, normal, docs, contributor, trunk }) {
  const landed = [commits > 0 ? `${count(commits, 'commit', 'commits')} reached ${trunk}` : '', merged ? 'a pull request was merged' : ''].filter(Boolean).join(' and ');
  return (
    `Work has landed: ${landed}. One question before the turn ends: what went wrong on the way that no step caught? ` +
    `Read again first: ${count(told.messages, 'message', 'messages')} of the director's and ${count(told.failed, 'tool call', 'tool calls')} that failed${normal === undefined ? '' : `, where ${normal} is usual here`}. A mistake that a test, a check, a review or a tester caught is no answer.\n` +
    'Nothing? End the turn, and write nothing down.\n' +
    'Something? Mend it first. Then: how could it occur? Where a new rule or a new test brought an older fault to light, the system works and the mend is all. Where somebody met it by chance, look for the others of its kind and close the gap that let them through: by a test, a check or a spec before a rule on a page. ' +
    `Then write its lesson: ${SCRIPT} write ${docs}/${PAGE} --kind "<kind of work>" --by "<your name>" --score <0-100> --happened "<what was seen, with the director's words or a count>" --cause "<what was missing>" --question "<the question that would have shown it before the first try, or none: the reason>" --better "<what would have made it ten points higher>" --change "<the test, check, spec, step or page that catches it from now on, or none: the reason>"${contributor ? ' --beyond "<the rule another project would need, without this project\'s names, or no: the reason>"' : ''}\n` +
    `Somebody else judges it, and the report to the director leaves it out (Work Ends With A Look Back, ${STANDARDS}/work-ends-with-a-look-back.md).`
  );
}

function unjudged(late, { docs }) {
  return (
    `${count(late.length, 'lesson waits', 'lessons wait')} more than a day to be judged: ${named(late.map(({ kind }) => kind))}. ` +
    `Somebody other than the writer judges each: ${SCRIPT} judge ${docs}/${PAGE} --kind "<kind>" --by "<your name>" --verdict "<kept: the page or commit of the change, or dropped: the reason>" ` +
    `(Work Ends With A Look Back: The Judgment, ${STANDARDS}/work-ends-with-a-look-back-the-judgment.md).`
  );
}

function unfiled(due, { filing }) {
  const isReviewed = filing === REVIEW;
  return (
    `${count(due.length, 'lesson for other projects is', 'lessons for other projects are')} still to be filed: ${named(due.map(({ kind, page }) => `${kind} (${page})`))}. ` +
    `${isReviewed ? 'Draft each now, and show the director the drafts in one list' : 'File each now as an issue'}, a signal with its one case, since the source sees whether another project met it too. Then take it off the list: ${SCRIPT} file <page> --kind "<kind>" --by "<your name>" --filed "<its ${isReviewed ? 'draft or its issue' : 'issue'}, or no: the reason>" ` +
    `(Work Ends With A Look Back: Beyond The Project, ${STANDARDS}/work-ends-with-a-look-back-beyond-the-project.md).`
  );
}

if (isEntryPoint(import.meta.url)) {
  asHook('The Lesson Check', (payload) => {
    if (typeof payload.cwd === 'string' && existsSync(payload.cwd)) {
      process.chdir(payload.cwd);
    }
    const start = payload.stop_hook_active === true ? undefined : firstEntry(payload.transcript_path, (entry) => entry.timestamp !== undefined)?.timestamp;
    if (start === undefined || git(['rev-list', '--all', '-1']) === '') {
      return;
    }
    const settings = project();
    const { docs, trunk, contributor } = settings;
    const file = join(git(['rev-parse', '--git-dir']).trim(), RECORD);
    const last = lastQuestion(file);
    const told = stretch(entriesFromEnd(payload.transcript_path), Date.parse(last?.at));

    const own = ownWork(trunk);
    const tips = trunkTips(trunk);
    const gained = new Set(git(['rev-list', ...tips, '--not', ...(last?.trunk ?? [])]).split('\n'));
    const from = Date.parse(told.lesson ?? (last === undefined ? start : undefined));
    const isLanded = ({ at, commit }) => !(at < from) && gained.has(commit);
    const isOfSession = ({ at }) => at >= Date.parse(start);
    const files = filesOf(own.filter((work) => isLanded(work) || isOfSession(work)), docs);
    const changes = ({ commit }) => files.get(commit).length > 0;
    const landed = new Set(own.filter((work) => isLanded(work) && changes(work)).map(({ commit }) => commit));

    const normal = usual(last?.failed ?? []);
    const isPage = (path) => path.startsWith(`${docs}/`) && path.endsWith('.md');
    const asks = told.merged || [...landed].some((commit) => !files.get(commit).every(isPage)) || (landed.size > 0 && told.failed > normal);
    if (asks || told.lesson !== undefined || (last === undefined && landed.size === 0)) {
      const stretches = [...(asks ? [told.failed] : []), ...(told.lesson === undefined ? [] : [told.before]), ...(last?.failed ?? [])];
      const at = asks ? (told.end ?? last.at) : (told.lesson ?? start);
      writeFileSync(file, `${JSON.stringify({ trunk: tips, at, failed: stretches.slice(0, STRETCHES_KEPT) })}\n`);
    }

    const reasons = asks ? [question({ commits: landed.size, merged: told.merged, told, normal, docs, contributor, trunk })] : [];
    if (own.some((work) => isOfSession(work) && changes(work))) {
      const page = `${docs}/${PAGE}`;
      const late = existsSync(page) ? lessons(readFileSync(page, 'utf8')).filter((lesson) => lesson.open && isOld(lesson)) : [];
      const due = contributor ? unfiledLessons().filter((lesson) => asks || isFromAnotherDay(lesson)) : [];
      reasons.push(...(late.length > 0 ? [unjudged(late, settings)] : []), ...(due.length > 0 ? [unfiled(due, settings)] : []));
    }
    if (reasons.length > 0) {
      console.error(`Refused: ${reasons.join('\n\n')}`);
      throw new Exit(2);
    }
  });
}
