#!/usr/bin/env node
// The Ticket Id Check: refuses a commit of code or tests without a ticket's or a story's id as its scope, in a
// project on the tickets workflow.
//
// usage: ticket-id-check.mjs <message file>
//
// Run as the commit-msg hook, beside the commitlint, on every commit, with the message file git hands the
// hook. It reads the message and the staged files. Code and tests are every staged file outside the docs
// folder that coentrify.json names, a markdown file anywhere aside, and every file of the wiki's own folders
// inside the docs, .vitepress and public. A commit that stages any refuses unless the scope of its subject is
// an id: the prefix of a ticket's type, a dash and a number, such as FEAT-123 or STORY-1. A commit that adds
// a page to the archive, or renames one into it from outside, takes the id of a page it archives as its scope,
// read from the file's name, or the id of the story every page it archives names in its story field, as a
// story's merge archives its tickets, or of the ticket they all stand under. An edit of a page already in the archive, and a page renamed inside it,
// ask nothing. A commit of docs alone passes with a freeform scope, a subject
// git writes for a merge passes, and a project on another workflow passes.
import { readFileSync } from 'node:fs';
import { messageLines } from './attribution-check.mjs';
import { git, isOnTickets, project, stagedText } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const MARKDOWN = '.md';
const MERGE_SUBJECT = /^Merge /;
const SCOPE = /^[a-z]+\(([^()]+)\)!?: /;
const ID = /^[A-Z][A-Z0-9]*-\d+$/;
const SHOWN_FILES = 3;
const WIKI_FOLDERS = ['.vitepress', 'public'];
const ARCHIVE = 'development/archive';
const FILE_ID = /^([a-z][a-z0-9]*-\d+)-/;
const STORY_FIELD = /^(?:story|parent):\s*([A-Z][A-Z0-9]*-\d+)\s*$/m;

const [file] = process.argv.slice(2);
if (file === undefined) {
  console.error('ticket-id: name the file that holds the message, as the commit-msg hook hands it');
  throw new Exit(2);
}
const { docs, workflow } = project();
if (!isOnTickets({ workflow })) {
  throw new Exit(0);
}
const staged = git(['diff', '--cached', '--name-status', '-M'])
  .split('\n')
  .filter(Boolean)
  .map((row) => row.split('\t'))
  .map(([status, ...paths]) => ({ status, from: paths[0], path: paths.at(-1) }));
const isWikiTooling = (path) => WIKI_FOLDERS.some((folder) => path.startsWith(`${docs}/${folder}/`));
const code = staged
  .map(({ path }) => path)
  .filter((path) => (!path.startsWith(`${docs}/`) && !path.endsWith(MARKDOWN)) || isWikiTooling(path));
const archive = `${docs}/${ARCHIVE}/`;
// The pages a commit brings into the archive: added there, or renamed into it from outside. An edit of a page
// already there, and a rename inside it, bring nothing in.
const comesIn = ({ status, from, path }) =>
  path.startsWith(archive) && path.endsWith(MARKDOWN) && (status.startsWith('A') || (status.startsWith('R') && !from.startsWith(archive)));
const broughtIn = staged.filter(comesIn).map(({ path }) => ({ path, id: path.split('/').at(-1).match(FILE_ID)?.[1]?.toUpperCase() }));
const archived = broughtIn.map(({ id }) => id).filter(Boolean);
// The story every page a commit archives names in its story field, or nothing when they differ or one names none.
const stories = new Set(broughtIn.map(({ path }) => stagedText(path).match(STORY_FIELD)?.[1]));
const story = stories.size === 1 ? [...stories][0] : undefined;
const subject = messageLines(readFileSync(file, 'utf8')).find((line) => line.trim() !== '') ?? '';
const scope = subject.match(SCOPE)?.[1];
if (archived.length > 0 && !MERGE_SUBJECT.test(subject) && !archived.includes(scope) && !(story !== undefined && scope === story)) {
  console.error(`ticket-id: "${subject}" brings ${archived.join(', ')} into the archive without its id as its scope. Write it as docs(${archived[0]}): description (Commits, Ticket Scope)`);
  throw new Exit(1);
}
if (code.length > 0 && !MERGE_SUBJECT.test(subject) && !(scope && ID.test(scope))) {
  const shown = code.slice(0, SHOWN_FILES).join(', ') + (code.length > SHOWN_FILES ? ' and more' : '');
  console.error(`ticket-id: "${subject}" commits code or tests, ${shown}, without a ticket's or a story's id as its scope. Write it as feat(FEAT-123): description (Commits, Ticket Scope)`);
  throw new Exit(1);
}
