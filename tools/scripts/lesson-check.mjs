#!/usr/bin/env node
// The Lesson Check: asks what was learned at the end of a turn that committed work, as a Claude Code Stop hook.
//
// usage: lesson-check.mjs, with the hook's JSON on standard input
//
// It reads the transcript the JSON names and the reflog of the session's folder. The stretch it judges runs from
// the last reply with a Learned line, or from the start of the transcript. Where the stretch holds a commit or a
// merge that changes a file outside the records and the development docs, the reply that ends the turn, or one after that work, holds
// a line that opens with "Learned:", gives a score from 0 to 100, and names what changed, by a link, a path or a
// ticket's id, or says "no change" with a reason. Where it does not, the hook refuses once with exit 2. Its reason
// holds open questions and what code counted in the stretch: the director's messages and the tool calls that
// failed, beside the usual number of the session's earlier stretches once there are three. A turn a stop hook
// already refused passes, and so does a pull, since only the folder's own commits stand in its reflog as commits.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { git, isEntryPoint, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const SOURCE = join('node_modules', 'coentrify', 'src');
const HUMAN = 'human';
const RECORDS = ['records', 'development'];
const SECOND = 1000;
const LEARNED = /^[ \t]*(?:[-*][ \t]+)?(?:\*\*)?Learned:(?:\*\*)?[ \t]*(.+)$/gm;
const SCORE = /\b(?:100|[1-9]?\d)\b/;
const NO_CHANGE = /\bno change\b[\s,.:]*(.*)$/i;
const REASON_WORDS = 4;
const STRETCHES_FOR_USUAL = 3;
// What names a change: a link, a path with a folder or an extension, or a ticket's id.
const NAMES_CHANGE = /\]\([^)]+\)|[\w.-]+\/[\w./-]+|[\w-]+\.(?:md|m?[jt]sx?|json|gd|py|ya?ml|css|scss|html)\b|\b[A-Z]{2,}-\d+\b/;
const REFLOG_LINE = /^\S+@\{(\d+)\} (\S+) (.*)$/;
const OWN_WORK = /^(?:commit|merge|cherry-pick|revert)\b/;
const REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;

// Whether a Learned line gives a score, and names what changed or why nothing did.
export function isLesson(line) {
  const none = line.match(NO_CHANGE);
  const settled = none === null ? NAMES_CHANGE.test(line) : none[1].split(/\s+/).filter(Boolean).length >= REASON_WORDS;
  return settled && SCORE.test(line.replace(new RegExp(NAMES_CHANGE, 'g'), ''));
}

export const holdsLesson = (reply) => [...reply.matchAll(LEARNED)].some((match) => isLesson(match[1]));

function parts(entry) {
  const content = entry.message?.content;
  return typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : [];
}

const text = (entry) => parts(entry).filter((part) => part?.type === 'text').map((part) => part.text ?? '').join('\n');

function entries(path) {
  if (!path || !existsSync(path)) {
    return [];
  }
  return readFileSync(path, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return undefined;
      }
    })
    .filter(Boolean);
}

// The commits and merges made in this folder from a moment on that change more than the records.
function workSince(moment, docs) {
  const kept = RECORDS.map((folder) => `${docs}/${folder}/`);
  if (git(['rev-list', '--all', '-1']) === '') {
    return 0;
  }
  return git(['log', '-g', '--date=unix', '--format=%gd %H %gs', 'HEAD'])
    .split('\n')
    .map((line) => line.match(REFLOG_LINE))
    .filter((match) => match !== null && Number(match[1]) * SECOND >= moment && OWN_WORK.test(match[3]))
    .filter(([, , commit]) =>
      git(['show', '-m', '--first-parent', '--name-only', '--format=', commit])
        .split('\n')
        .some((path) => path !== '' && !kept.some((folder) => path.startsWith(folder))),
    ).length;
}

const failures = (stretch) => stretch.flatMap(parts).filter((part) => part?.type === 'tool_result' && part.is_error === true).length;

// The middle number of failed calls in the stretches that ended in a lesson, or undefined while they are few.
function usual(transcript) {
  const counts = [];
  let from = 0;
  transcript.forEach((entry, index) => {
    if (entry.type === 'assistant' && holdsLesson(text(entry))) {
      counts.push(failures(transcript.slice(from, index)));
      from = index + 1;
    }
  });
  return counts.length < STRETCHES_FOR_USUAL ? undefined : counts.sort((one, other) => one - other)[Math.floor(counts.length / 2)];
}

const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  if (typeof payload.cwd === 'string' && existsSync(payload.cwd)) {
    process.chdir(payload.cwd);
  }
  const transcript = payload.stop_hook_active === true ? [] : entries(payload.transcript_path);
  const replies = transcript.filter((entry) => entry.type === 'assistant');
  const reply = payload.last_assistant_message ?? text(replies.findLast((entry) => text(entry) !== '') ?? {});
  if (transcript.length > 0 && !holdsLesson(reply)) {
    const last = transcript.findLastIndex((entry) => entry.type === 'assistant' && holdsLesson(text(entry)));
    const stretch = transcript.slice(last + 1);
    const start = Date.parse((last === -1 ? transcript.find((entry) => entry.timestamp) : transcript[last])?.timestamp);
    const commits = Number.isNaN(start) ? 0 : workSince(start, project().docs);
    if (commits > 0) {
      const messages = stretch.filter((entry) => entry.type === 'user' && entry.isMeta !== true && entry.origin?.kind === HUMAN && text(entry).replace(REMINDER, '').trim() !== '').length;
      const normal = usual(transcript);
      const beside = normal === undefined ? '' : `, where ${normal} is usual here`;
      console.error(
        `Refused: the work ended with no look back. Since the last one: ${count(commits, 'commit', 'commits')}, ${count(messages, 'message', 'messages')} of the director's and ${count(failures(stretch), 'tool call', 'tool calls')} that failed${beside}. ` +
          'Read them again first. How did it go, from 0 to 100? What would have made it ten points higher? What does the director say about it, in their own words? Which part took the most tries, and how many would be normal? ' +
          'Then change the rule, check, design or taste page the next agent reads, the way healing says, and write one line in a working note, never in the report to the director: "Learned: <score>. <What would make it ten points higher>. <What changed, linked>", or "No change: <the reason>" in the last place ' +
          `(Work Ends With A Look Back, ${SOURCE}/standards/behavior/work-ends-with-a-look-back.md).`,
      );
      throw new Exit(2);
    }
  }
}
