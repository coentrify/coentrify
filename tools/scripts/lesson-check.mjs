#!/usr/bin/env node
// The Lesson Check: asks what was learned at the end of a turn that committed work, as a Claude Code Stop hook.
//
// usage: lesson-check.mjs, with the hook's JSON on standard input
//
// It reads the transcript the JSON names from its end, the reflog of the session's folder and the lessons page. The
// stretch it judges runs from the last lesson the Lesson script wrote or judged, or from the start of the transcript.
// Where the stretch holds a commit or a merge that changes a file other than a page of the docs, or changes such a
// page outside the records and the development docs after more failed calls than usual, the hook refuses once with
// exit 2. Its reason holds open questions and what code counted in the stretch: the director's messages and the tool
// calls that failed, beside the usual number of the latest stretches before it once there are three. In a session
// that committed work it also refuses once while a lesson waits more than a day to be judged. A turn a stop hook
// already refused passes, and so does a pull, since only the folder's own commits stand in its reflog as commits.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { asHook } from './as-hook.mjs';
import { git, isEntryPoint, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { DONE, lessons } from './lesson.mjs';
import { entriesFromEnd, firstEntry, textOf } from './transcript.mjs';

const SOURCE = join('node_modules', 'coentrify', 'src');
const HUMAN = 'human';
const RECORDS = ['records', 'development'];
const SECOND = 1000;
const DAY = 24 * 60 * 60 * SECOND;
const PAGE = 'records/lessons.md';
const SCRIPT = 'lesson.mjs';
// A call of the script by its name, or through a package script, whose output tells whether it was the Lesson script.
const CALL = /lesson\.mjs|\b(?:npm|pnpm|yarn|bun)\b/;
const STRETCHES_FOR_USUAL = 3;
const STRETCHES_KEPT = 9;
const REFLOG_LINE = /^\S+@\{(\d+)\} (\S+) (.*)$/;
const OWN_WORK = /^(?:commit|merge|cherry-pick|revert)\b/;
const REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;

function parts(entry) {
  const content = entry.message?.content;
  return typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : [];
}

// Whether an entry is a message of the director's, with words of its own.
const isMessage = (entry) => entry.type === 'user' && entry.isMeta !== true && entry.origin?.kind === HUMAN && textOf(entry).replace(REMINDER, '').trim() !== '';

const said = (part) => (typeof part.content === 'string' ? part.content : (part.content ?? []).map((piece) => piece?.text ?? '').join('\n'));

// What the check needs of a transcript: the stretch since the last look back, the moment of that look back, and the
// failed calls of each stretch before it. The entries come the latest first, and the walk ends once it knows enough
// stretches for the usual number. A look back is the result of a call of the Lesson script that wrote or judged a
// lesson, and its call stands before it, so a result counts from the moment its call is met.
export function stretches(entries) {
  const open = [{ failed: 0, messages: 0 }];
  const results = new Map();
  let any = false;
  const tally = (stretch, entry) => {
    stretch.failed += parts(entry).filter((part) => part?.type === 'tool_result' && part.is_error === true).length;
    stretch.messages += isMessage(entry) ? 1 : 0;
  };
  for (const entry of entries) {
    any = true;
    const wrote = parts(entry).filter((part) => part?.type === 'tool_result' && part.is_error !== true && DONE.test(said(part)));
    if (wrote.length > 0) {
      // Whether this ends a stretch is known at its call, so what comes before it is counted apart until then.
      const stretch = { failed: 0, messages: 0, ends: entry.timestamp, own: { failed: 0, messages: 0 }, called: false };
      tally(stretch.own, entry);
      open.push(stretch);
      wrote.forEach((part) => results.set(part.tool_use_id, stretch));
      continue;
    }
    tally(open.at(-1), entry);
    for (const part of parts(entry)) {
      if (part?.type === 'tool_use' && CALL.test(String(part.input?.command ?? '')) && results.has(part.id)) {
        results.get(part.id).called = true;
      }
    }
    if (open.length > STRETCHES_KEPT && open.filter((stretch) => stretch.called).length > STRETCHES_KEPT) {
      return summed(open.slice(0, open.findLastIndex((stretch) => stretch.called)), any);
    }
  }
  return summed(open, any);
}

// The stretches whose end is a look back, with those that turned out to end in none added to the one after them.
function summed(open, any) {
  const kept = [open[0]];
  for (const stretch of open.slice(1)) {
    if (stretch.called) {
      kept.push(stretch);
    } else {
      const after = kept.at(-1);
      after.failed += stretch.failed + stretch.own.failed;
      after.messages += stretch.messages + stretch.own.messages;
    }
  }
  const [current, ...past] = kept;
  return { any, current, last: past[0]?.ends, looked: past.length > 0, past: past.map((stretch) => stretch.failed) };
}

// The commits and merges made in this folder from a moment on that change more than the records, and whether one
// changes a file other than a page of the docs.
function workSince(moment, docs) {
  const kept = RECORDS.map((folder) => `${docs}/${folder}/`);
  if (git(['rev-list', '--all', '-1']) === '') {
    return { commits: 0, beyondPages: false };
  }
  const isPage = (path) => path.startsWith(`${docs}/`) && path.endsWith('.md');
  const work = git(['log', '-g', '--date=unix', '--format=%gd %H %gs', 'HEAD'])
    .split('\n')
    .map((line) => line.match(REFLOG_LINE))
    .filter((match) => match !== null && Number(match[1]) * SECOND >= moment && OWN_WORK.test(match[3]))
    .map(([, , commit]) =>
      git(['show', '-m', '--first-parent', '--name-only', '--format=', commit])
        .split('\n')
        .filter((path) => path !== '' && !kept.some((folder) => path.startsWith(folder))),
    )
    .filter((paths) => paths.length > 0);
  return { commits: work.length, beyondPages: work.some((paths) => !paths.every(isPage)) };
}

// The middle number of failed calls in the stretches that ended in a lesson, or undefined while they are few.
function usual(counts) {
  return counts.length < STRETCHES_FOR_USUAL ? undefined : counts.toSorted((one, other) => one - other)[Math.floor(counts.length / 2)];
}

// The kinds of the lessons that wait more than a day to be judged.
function waiting(page) {
  return existsSync(page)
    ? lessons(readFileSync(page, 'utf8'))
        .filter((lesson) => lesson.open && Date.now() - Date.parse(lesson.at.replace(' ', 'T')) > DAY)
        .map((lesson) => lesson.kind)
    : [];
}

const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;

if (isEntryPoint(import.meta.url)) {
  asHook('The Lesson Check', (payload) => {
    if (typeof payload.cwd === 'string' && existsSync(payload.cwd)) {
      process.chdir(payload.cwd);
    }
    const { any, current, last, looked, past } = stretches(payload.stop_hook_active === true ? [] : entriesFromEnd(payload.transcript_path));
    if (any) {
      const { docs, contributor } = project();
      const since = (timestamp) => {
        const moment = Date.parse(timestamp);
        return Number.isNaN(moment) ? { commits: 0, beyondPages: false } : workSince(moment, docs);
      };
      const start = firstEntry(payload.transcript_path, (entry) => entry.timestamp !== undefined)?.timestamp;
      const { commits, beyondPages } = since(looked ? last : start);
      const normal = usual(past);
      if (beyondPages || (commits > 0 && current.failed > normal)) {
        const beside = normal === undefined ? '' : `, where ${normal} is usual here`;
        console.error(
          `Refused: the work ended with no look back. Since the last one: ${count(commits, 'commit', 'commits')}, ${count(current.messages, 'message', 'messages')} of the director's and ${count(current.failed, 'tool call', 'tool calls')} that failed${beside}. ` +
            'Read them again first. How did it go, from 0 to 100? What would have made it ten points higher? What does the director say about it, in their own words? Which part took the most tries, and how many would be normal? What did you learn on the way that you needed at the start? Which question, answered before you began, would have led to a better result, and what has to change in the system so the next work like it has that answer before it starts? ' +
            `Then write the lesson: node ${SOURCE}/tools/scripts/${SCRIPT} write ${docs}/${PAGE} --kind "<kind of work>" --by "<your name>" --score <0-100> --happened "<what was seen, with their words or a count>" --cause "<what was missing>" --question "<the question that would have shown it before the first try, or none: the reason>" --better "<what would have made it ten points higher>" --change "<the page, step, check or ticket that has the question answered from now on, or none: the reason>"${contributor ? ' --beyond "<the rule another project would need, without this project\'s names, or no: the reason>"' : ''}. ` +
            `Somebody else judges it, and the report to the director leaves it out (Work Ends With A Look Back: The Lesson, ${SOURCE}/standards/behavior/work-ends-with-a-look-back-the-lesson.md).`,
        );
        throw new Exit(2);
      }
      const late = waiting(`${docs}/${PAGE}`);
      if (late.length > 0 && since(start).commits > 0) {
        console.error(
          `Refused: ${count(late.length, 'lesson waits', 'lessons wait')} more than a day to be judged: ${late.join(', ')}. ` +
            `Somebody other than the writer judges each: node ${SOURCE}/tools/scripts/${SCRIPT} judge ${docs}/${PAGE} --kind "<kind>" --by "<your name>" --verdict "<kept: the page or commit of the change, or dropped: the reason>"${contributor ? ' --filed "<for a kept one that holds beyond the project: its issue or its draft, waits: the reason, or no: the reason>"' : ''} ` +
            `(Work Ends With A Look Back: The Lesson, ${SOURCE}/standards/behavior/work-ends-with-a-look-back-the-lesson.md).`,
        );
        throw new Exit(2);
      }
    }
  });
}
