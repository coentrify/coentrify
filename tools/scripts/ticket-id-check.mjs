#!/usr/bin/env node
// The Ticket Id Check: refuses a commit of code or tests without a ticket's or a story's id as its scope, in a
// project on the tickets workflow.
//
// usage: ticket-id-check.mjs <message file>
//
// Run as the commit-msg hook, beside the commitlint, on every commit, with the message file git hands the
// hook. It reads the message and the staged files. Code and tests are every staged file outside the docs
// folder that coentrify.json names, a markdown file anywhere aside. A commit that stages any refuses unless
// the scope of its subject is an id: the prefix of a ticket's type, a dash and a number, such as FEAT-123 or
// STORY-1. A commit of docs alone passes with a freeform scope, a subject git writes for a merge passes, and
// a project on another workflow passes.
import { readFileSync } from 'node:fs';
import { messageLines } from './attribution-check.mjs';
import { git, project } from './docs-checks.mjs';

const TICKETS = 'tickets';
const MARKDOWN = '.md';
const MERGE_SUBJECT = /^Merge /;
const SCOPE = /^[a-z]+\(([^()]+)\)!?: /;
const ID = /^[A-Z][A-Z0-9]*-\d+$/;
const SHOWN_FILES = 3;

const [file] = process.argv.slice(2);
if (file === undefined) {
  console.error('ticket-id: name the file that holds the message, as the commit-msg hook hands it');
  process.exit(2);
}
const { docs, workflow } = project();
if (workflow !== TICKETS) {
  process.exit(0);
}
const code = git(['diff', '--cached', '--name-only'])
  .split('\n')
  .filter((path) => path && !path.startsWith(`${docs}/`) && !path.endsWith(MARKDOWN));
const subject = messageLines(readFileSync(file, 'utf8')).find((line) => line.trim() !== '') ?? '';
const scope = subject.match(SCOPE)?.[1];
if (code.length > 0 && !MERGE_SUBJECT.test(subject) && !(scope && ID.test(scope))) {
  const shown = code.slice(0, SHOWN_FILES).join(', ') + (code.length > SHOWN_FILES ? ' and more' : '');
  console.error(`ticket-id: "${subject}" commits code or tests, ${shown}, without a ticket's or a story's id as its scope. Write it as feat(FEAT-123): description (Commits, Ticket Scope)`);
  process.exit(1);
}
