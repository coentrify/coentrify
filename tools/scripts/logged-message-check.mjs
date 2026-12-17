#!/usr/bin/env node
// The Logged Message Check: refuses the end of a turn once while the director's latest message has no request
// log entry, as a Claude Code Stop hook.
//
// usage: logged-message-check.mjs, with the hook's JSON on standard input
//
// Run from the root of a project whose coentrify.json lists log under records. It reads the director's latest
// message in the transcript the JSON names: the last user entry whose origin is of kind human, so tool results,
// hook feedback, task notifications and messages of other sessions are no message of the director's, and a
// transcript without the field passes. The message's moment is read in local time, and its page is the one of
// its DEV day, which turns at 04:00, in records/log/ under the docs folder. The page holds the entry when it has
// a time heading at the message's minute or later in the DEV day. Where it has none, the hook refuses once with
// exit 2, and its reason names The Request Log and the fix. A turn a stop hook already refused passes. The hook
// judges the session's folder, the cwd in the hook's input, and a linked worktree passes, since the log is kept
// in the main checkout.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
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

// The moment of the director's latest message: the last user entry whose origin is of kind human.
export function latestMessage(transcript) {
  const entry = transcript.findLast((line) => line.type === 'user' && line.isMeta !== true && line.origin?.kind === HUMAN);
  const moment = entry === undefined ? undefined : new Date(entry.timestamp);
  return moment === undefined || Number.isNaN(moment.getTime()) ? undefined : moment;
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

// Whether the folder is a linked worktree: its git dir is not the common one.
function inWorktree() {
  try {
    const [own, common] = git(['rev-parse', '--path-format=absolute', '--git-dir', '--git-common-dir']).trim().split('\n');
    return own !== common;
  } catch {
    return false;
  }
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  if (typeof payload.cwd === 'string' && existsSync(payload.cwd)) {
    process.chdir(payload.cwd);
  }
  if (payload.stop_hook_active !== true && keepsLog() && !inWorktree()) {
    const moment = latestMessage(entries(payload.transcript_path));
    if (moment !== undefined) {
      const { page, time, minute } = entryOf(moment);
      const path = join(project().docs, LOG_FOLDER, page);
      if (!existsSync(path) || !logged(readFileSync(path, 'utf8'), minute)) {
        console.error(
          `Refused: the director's message of ${time} has no entry in the request log, ${path}. Every message is logged before the turn ends (The Request Log, ${SOURCE}/standards/records/request-log.md). Run Log Append, node ${SOURCE}/tools/scripts/log-append.mjs, write the entry under the heading it prints, then end the turn.`,
        );
        throw new Exit(2);
      }
    }
  }
}
