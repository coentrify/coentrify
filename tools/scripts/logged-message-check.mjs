#!/usr/bin/env node
// The Logged Message Check: refuses the end of a turn once while the director's latest message has no request
// log entry, or an entry that does not say what the message taught, as a Claude Code Stop hook.
//
// usage: logged-message-check.mjs, with the hook's JSON on standard input
//
// Run from the root of a project whose coentrify.json lists log under records. It reads the director's latest
// message in the transcript the JSON names: the last user entry whose origin is of kind human and that holds words
// once its system reminders are taken out, so tool results, hook feedback, task notifications, messages of other
// sessions, an entry of reminders alone and a shell command the director typed, which the app wraps in a tag of its
// own, are no message of the director's, and a transcript without the field passes. The message's moment is read in local time, and its page is the one of
// its DEV day, which turns at 04:00, in records/log/ under the docs folder. The page holds the entry when it has
// a time heading at the message's minute or later in the DEV day. Where it has none, the hook refuses once with
// exit 2, and its reason names The Request Log and the fix. The entry of each message this session heard that day
// also says what the message taught, on a line of its own: "Lesson:" with a link to the rule or the filing, "none:"
// with a reason, or a dash where the message holds no feedback. The entries before the page's first such line are left
// alone, apart from the latest message's, so a project is asked from its next message on. A turn a stop hook already refused passes. The hook
// judges the session's folder, the cwd in the hook's input. In a linked worktree it reads the log of the main
// checkout, the folder of the git common dir, since the log is kept there, and passes when that checkout is not on
// disk.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { git, isEntryPoint, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const CONFIG = 'coentrify.json';
const LOG = 'log';
const LOG_FOLDER = join('records', 'log');
const SOURCE = join('node_modules', 'coentrify', 'src');
const HUMAN = 'human';
const DAY_TURNS_AT_HOUR = 4;
const MINUTES_IN_DAY = 24 * 60;
const TIME_HEADING = /^## (\d{2}):(\d{2})\s*$/gm;
const LESSON = /^(?:[-*] )?Lesson:[ \t]*(.*?)[ \t]*$/gm;
// What answers a lesson line: a dash, a link or an address, or "none:" with a reason in words.
const ANSWER = /^(?:-|`-`|.*\]\([^)\s]+\).*|.*https?:\/\/\S+.*|none:.*[\p{L}\p{N}].*)$/u;
const REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;
// The tags the app wraps a shell command the director types, and its output, in.
const APP_TAG = /^<(bash-input|bash-stdout|bash-stderr|local-command-stdout|local-command-stderr)>/;

const pad = (number) => String(number).padStart(2, '0');

// The minutes of a time since the DEV day turned, so 00:30 comes after 23:00 on the same page.
const sinceTurn = (hours, minutes) => (hours * 60 + minutes - DAY_TURNS_AT_HOUR * 60 + MINUTES_IN_DAY) % MINUTES_IN_DAY;

// The page and the minute of a moment: the date of its DEV day and its time, both in local time.
export function entryOf(moment) {
  const day = new Date(moment.getTime() - DAY_TURNS_AT_HOUR * 60 * 60 * 1000);
  return {
    page: `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}.md`,
    time: `${pad(moment.getHours())}:${pad(moment.getMinutes())}`,
    minute: sinceTurn(moment.getHours(), moment.getMinutes()),
  };
}

// Whether a page holds a time heading at the minute or later in its DEV day.
export function logged(page, minute) {
  return [...page.matchAll(TIME_HEADING)].some((match) => sinceTurn(Number(match[1]), Number(match[2])) >= minute);
}

// The entries of a page in their order: the time of each, its minute in the DEV day and what its lesson lines say.
function entriesOf(page) {
  const headings = [...page.matchAll(TIME_HEADING)];
  return headings.map((match, index) => ({
    time: `${match[1]}:${match[2]}`,
    minute: sinceTurn(Number(match[1]), Number(match[2])),
    lessons: [...page.slice(match.index + match[0].length, headings[index + 1]?.index).matchAll(LESSON)].map((lesson) => lesson[1]),
  }));
}

// The times of the entries that do not say what their message taught, for the minutes of the messages heard, the
// latest last.
export function unanswered(page, minutes) {
  const all = entriesOf(page);
  const first = all.findIndex(({ lessons }) => lessons.length > 0);
  const latest = all.findIndex(({ minute }) => minute >= minutes.at(-1));
  const heard = new Set(minutes.map((minute) => all.findIndex((entry) => entry.minute >= minute)));
  return all
    .filter((entry, index) => heard.has(index) && (index === latest || (first !== -1 && index > first)))
    .filter(({ lessons }) => lessons.length === 0 || !lessons.every((lesson) => ANSWER.test(lesson)))
    .map(({ time }) => time);
}

// The words of an entry, its system reminders taken out.
function words(entry) {
  const content = entry.message?.content;
  const text = typeof content === 'string' ? content : Array.isArray(content) ? content.filter((block) => block?.type === 'text').map((block) => block.text ?? '').join('\n') : '';
  return text.replace(REMINDER, '').trim();
}

// Whether an entry is a message of the director's: of kind human, with words of its own that no app tag wraps.
const spoken = (line) => {
  if (line.type !== 'user' || line.isMeta === true || line.origin?.kind !== HUMAN) {
    return false;
  }
  const text = words(line);
  return text !== '' && !APP_TAG.test(text);
};

// The moments of the director's messages: the user entries of kind human that hold the director's words.
export function messages(transcript) {
  return transcript.filter(spoken).map((entry) => new Date(entry.timestamp)).filter((moment) => !Number.isNaN(moment.getTime()));
}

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

function keepsLog() {
  return existsSync(CONFIG) && (JSON.parse(readFileSync(CONFIG, 'utf8')).records ?? []).includes(LOG);
}

// The folder that keeps the log: the session's own, or in a linked worktree the main checkout, the folder of the git
// common dir, or null when that checkout is not on disk.
function logHome() {
  try {
    const [own, common] = git(['rev-parse', '--path-format=absolute', '--git-dir', '--git-common-dir']).trim().split('\n');
    if (own === common) {
      return process.cwd();
    }
    const main = dirname(common);
    return existsSync(join(main, CONFIG)) ? main : null;
  } catch {
    return process.cwd();
  }
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  if (typeof payload.cwd === 'string' && existsSync(payload.cwd)) {
    process.chdir(payload.cwd);
  }
  const home = payload.stop_hook_active === true ? null : logHome();
  if (home !== null) {
    process.chdir(home);
  }
  if (home !== null && keepsLog()) {
    const heard = messages(entries(payload.transcript_path)).map(entryOf);
    if (heard.length > 0) {
      const { page, time, minute } = heard.at(-1);
      const path = join(project().docs, LOG_FOLDER, page);
      const text = existsSync(path) ? readFileSync(path, 'utf8') : '';
      if (!logged(text, minute)) {
        console.error(
          `Refused: the director's message of ${time} has no entry in the request log, ${path}. Every message is logged before the turn ends (The Request Log, ${SOURCE}/standards/records/request-log.md). Run Log Append, node ${SOURCE}/tools/scripts/log-append.mjs, write the entry under the heading it prints, then end the turn.`,
        );
        throw new Exit(2);
      }
      const open = unanswered(text, heard.filter((message) => message.page === page).map((message) => message.minute));
      if (open.length > 0) {
        console.error(
          `Refused: the entry of ${open.join(', ')} in ${path} does not say what the message taught. Ask of each piece of feedback what would have caught it before the director saw it, then end the entry with a line for each: "Lesson: [the rule or the filing](its address)", "Lesson: none: <the reason>", or "Lesson: -" where the message holds no feedback (Work Ends With A Look Back: The Signal, ${SOURCE}/standards/behavior/work-ends-with-a-look-back-the-signal.md).`,
        );
        throw new Exit(2);
      }
    }
  }
}
