#!/usr/bin/env node
// Log Append: adds the heading of a message to the request log, on the page of its DEV day.
//
// usage: log-append.mjs [--at <YYYY-MM-DDTHH:MM>]
//
// Run from the root of the project, for every message, before its entry is written. The docs folder comes
// from coentrify.json, and the log stands in records/log/ under it. The page is picked by the DEV day's
// date: before 04:00 local time the date is the day before, so a session past midnight stays on its page. A
// page that does not exist yet opens with its H1, the date and its DEV day, # 2026-09-14 - DEV day 6. The DEV
// day goes on from the newest page that carries one: its day, the days with a commit since, each turning at
// 04:00, and the new day itself. A log without such a page starts at DEV day 1. The script
// appends the time heading from the clock, ## HH:MM, and prints the page, for the agent to write the entry
// under it. When the page's last time heading already carries the minute, it appends nothing, so one minute
// stays one entry with one anchor, and the agent writes the next message under that entry. --at stands in for the clock. --help prints the usage, and any other argument refuses, both
// changing nothing.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { git, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const LOG_FOLDER = 'records/log';
const AT_FLAG = '--at';
const HELP_FLAG = '--help';
const USAGE = 'usage: log-append.mjs [--at <YYYY-MM-DDTHH:MM>], which appends the time heading of a message to the request log and prints its page';
const DAY_TURNS_AT_HOUR = 4;
const HOUR = 60 * 60 * 1000;
const PAGE = /^(\d{4}-\d{2}-\d{2})\.md$/;
const DEV_DAY = /^# \d{4}-\d{2}-\d{2} - DEV day (\d+)\s*$/m;
const MARKDOWN = '.md';
const TIME_HEADING = /^## \d{2}:\d{2}\s*$/gm;

const pad = (number) => String(number).padStart(2, '0');
const dateOf = (moment) => `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`;
// The date a moment counts toward, the day turning at 04:00 local time.
const devDateOf = (moment) => dateOf(new Date(moment.getTime() - DAY_TURNS_AT_HOUR * HOUR));

function clock() {
  const args = process.argv.slice(2);
  if (args.includes(HELP_FLAG)) {
    console.log(USAGE);
    throw new Exit(0);
  }
  const index = args.indexOf(AT_FLAG);
  const known = args.length === 0 || (args.length === 2 && index === 0);
  if (!known) {
    console.error(`log: ${args.join(' ')} is no argument the script takes, and nothing was appended. ${USAGE}`);
    throw new Exit(2);
  }
  if (index === -1) {
    return new Date();
  }
  const at = new Date(args[index + 1] ?? '');
  if (Number.isNaN(at.getTime())) {
    console.error(`log: ${AT_FLAG} takes a local date and time, such as 2026-09-14T21:00`);
    throw new Exit(2);
  }
  return at;
}

// The DEV day of a date: the day of the newest page before it that carries one, the days with a commit since,
// and the new day itself. A history cut short, such as a shallow clone's, still holds the days since that page.
function devDay(folder, today) {
  const dates = (existsSync(folder) ? readdirSync(folder) : [])
    .map((file) => file.match(PAGE)?.[1])
    .filter((date) => date !== undefined && date < today)
    .sort()
    .reverse();
  for (const newest of dates) {
    const day = readFileSync(join(folder, `${newest}${MARKDOWN}`), 'utf8').match(DEV_DAY)?.[1];
    if (day !== undefined) {
      return Number(day) + commitDays(newest, today) + 1;
    }
  }
  return 1;
}

// The days with a commit between two dates, neither counted.
function commitDays(from, to) {
  const days = git(['log', '--format=%at'])
    .split('\n')
    .filter(Boolean)
    .map((seconds) => devDateOf(new Date(Number(seconds) * 1000)))
    .filter((date) => date > from && date < to);
  return new Set(days).size;
}

const moment = clock();
const today = devDateOf(moment);
const folder = join(project().docs, LOG_FOLDER);
const page = join(folder, `${today}${MARKDOWN}`);
const heading = `## ${pad(moment.getHours())}:${pad(moment.getMinutes())}`;
if (existsSync(page)) {
  const text = readFileSync(page, 'utf8').replace(/\n*$/, '');
  if (text.match(TIME_HEADING)?.at(-1)?.trim() !== heading) {
    writeFileSync(page, `${text}\n\n${heading}\n`);
  }
} else {
  mkdirSync(folder, { recursive: true });
  writeFileSync(page, `# ${today} - DEV day ${devDay(folder, today)}\n\n${heading}\n`);
}
console.log(page);
