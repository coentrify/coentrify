#!/usr/bin/env node
// The Log Alone Check: refuses a commit that holds the request log alone.
//
// usage: log-alone-check.mjs <message file>
//
// Run as the commit-msg hook, on every commit, with the message file git hands the hook. It reads the staged
// paths, a deleted one included, and refuses when every one of them is a page of the request log, under
// records/log in the docs folder coentrify.json names. A log entry is committed with the turn's other records,
// or with the change parsed from it. A commit that stages nothing passes, a merge passes, read by its subject
// or by git's MERGE_HEAD, and a project whose records list in coentrify.json holds no activity log passes, since
// its day's close may have nothing else to commit the log with. A project on the flow passes too, since there the
// director's words are committed at once (A Fact Is Written Once).
import { readFileSync } from 'node:fs';
import { messageLines } from './attribution-check.mjs';
import { git, stagedPaths } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const PROJECT_FILE = 'coentrify.json';
const DEFAULT_DOCS = 'docs';
const LOG = 'log';
const ACTIVITY = 'activity';
const FLOW = 'flow';
const MERGE_SUBJECT = /^Merge /;

const [file] = process.argv.slice(2);
if (file === undefined) {
  console.error('log-alone: name the file that holds the message, as the commit-msg hook hands it');
  throw new Exit(2);
}
let settings = {};
try {
  settings = JSON.parse(readFileSync(PROJECT_FILE, 'utf8'));
} catch {
  settings = {};
}
const records = settings.records;
if (settings.workflow === FLOW || (Array.isArray(records) && !records.includes(ACTIVITY))) {
  throw new Exit(0);
}
const subject = messageLines(readFileSync(file, 'utf8')).find((line) => line.trim() !== '') ?? '';
let merging = true;
try {
  git(['rev-parse', '-q', '--verify', 'MERGE_HEAD']);
} catch {
  merging = false;
}
if (MERGE_SUBJECT.test(subject) || merging) {
  throw new Exit(0);
}
const log = `${settings.folders?.docs ?? DEFAULT_DOCS}/records/${LOG}/`;
const paths = stagedPaths();
if (paths.length > 0 && paths.every((path) => path.startsWith(log))) {
  console.error(`log-alone: "${subject}" commits the request log alone, ${paths.join(', ')}. Unstage the entry and commit it with the turn's next record or change (A Turn's Records Land Together). A brief or a ticket in a worktree can cite the entry while it stays open, since the Anchor Check reads the main checkout's log too`);
  throw new Exit(1);
}
