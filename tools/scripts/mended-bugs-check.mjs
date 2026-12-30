#!/usr/bin/env node
// The Mended Bugs Check: holds a branch that removes a line naming a mended bug to a word on what became of that bug
// (Building A Ticket).
//
// usage: mended-bugs-check.mjs [<branch>], the branch checked out where none is given
//
// Run from the root of a project that tracks tickets, before the branch lands. It reads the lines the branch takes out
// of the code since it left the trunk, and the tickets those lines name. A ticket that an added line names again, and
// one the branch's own commits are for, is left out. Each bug left over needs a line under "### Mended Bugs" in the Done
// part of a page the branch changes: held, by which check, gone, with the thing that had it, or back, with the new bug
// that holds it. Any other ticket is listed and needs no word. The pages are no code, so their lines are not read. A
// refusal exits 1, and a branch that cannot be read exits 2.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { TICKET_PREFIXES, finish, git, isEntryPoint, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const NAME = 'mended-bugs';
const TRUNK = 'main';
const CONFIG = 'coentrify.json';
const ID = new RegExp(`\\b(?:${TICKET_PREFIXES.join('|')})-\\d+\\b`, 'gi');
const BUG = /^BUG-/;
const HEADING = '### Mended Bugs';
const ANSWER = /\b(held|gone|back)\b/i;
const BACK = 'back';

const idsIn = (text) => (text.match(ID) ?? []).map((id) => id.toUpperCase());
const sectionOf = (text) => text.split(/^### Mended Bugs[ \t]*$/m)[1]?.split(/^#{1,3} /m)[0] ?? '';

// The lines a diff without context takes out, each with its file, and the ones it puts in. A line's own dashes never
// read as a header, since a header stands before the first @@ of its file.
export function changedLines(diff) {
  const changes = { removed: [], added: [] };
  let path;
  let isInside = false;
  for (const line of diff.split('\n')) {
    if (line.startsWith('diff --git ')) {
      isInside = false;
    } else if (line.startsWith('@@ ')) {
      isInside = true;
    } else if (!isInside) {
      path = line.match(/^--- "?a\/(.*?)"?$/)?.[1] ?? path;
    } else if (line.startsWith('-')) {
      changes.removed.push({ path, text: line.slice(1) });
    } else if (line.startsWith('+')) {
      changes.added.push(line.slice(1));
    }
  }
  return changes;
}

// The title of each of the tickets, read off its page on the branch. A ticket with no page there has none.
function titlesOf(ids, branch, folder) {
  const found = spawnSync('git', ['grep', '-l', '-z', '-E', `^id: *(${ids.join('|')})[[:space:]]*$`, branch, '--', folder], { encoding: 'utf8' }).stdout;
  return new Map(found.split('\0').filter(Boolean).map((page) => {
    const text = git(['show', page]);
    return [text.match(/^id: *(\S+)/m)[1], text.match(/^# (.+)$/m)?.[1].trim()];
  }));
}

if (isEntryPoint(import.meta.url)) {
  const { docs } = project();
  const trunk = (existsSync(CONFIG) ? JSON.parse(readFileSync(CONFIG, 'utf8')) : {}).trunk ?? TRUNK;
  const branch = process.argv[2] ?? 'HEAD';
  let base;
  try {
    base = git(['merge-base', trunk, branch]).trim();
  } catch {
    console.error(`${NAME}: no commit that ${trunk} and ${branch} share was found, so nothing was read`);
    throw new Exit(2);
  }
  const { removed, added } = changedLines(git(['-c', 'core.quotePath=false', 'diff', '-U0', '--no-ext-diff', '--no-color', '--no-renames', base, branch, '--', '.', `:(exclude)${docs}`, ':(exclude)*.md']));
  const again = new Set(added.flatMap(idsIn));
  const own = new Set(git(['log', '--format=%s', `${base}..${branch}`]).split('\n').flatMap((subject) => idsIn(subject.match(/^\w+\(([^)]*)\)/)?.[1] ?? '')));
  const named = new Map();
  for (const { path, text } of removed) {
    for (const id of idsIn(text).filter((one) => !again.has(one) && !own.has(one))) {
      named.set(id, new Set([...(named.get(id) ?? []), path]));
    }
  }
  const titles = named.size > 0 ? titlesOf([...named.keys()], branch, docs) : new Map();
  const nameOf = (id) => (titles.get(id) ? `${id} - ${titles.get(id)}` : id);
  const pages = git(['-c', 'core.quotePath=false', 'diff', '--name-only', '--diff-filter=ACMR', '-z', base, branch, '--', docs]).split('\0').filter((path) => path.endsWith('.md'));
  const answers = pages.flatMap((path) => sectionOf(git(['show', `${branch}:${path}`])).split('\n'));
  const bugs = [...named].filter(([id]) => BUG.test(id));
  finish(NAME, bugs.flatMap(([id, paths]) => {
    const answer = answers.find((line) => idsIn(line)[0] === id);
    const word = answer?.match(ANSWER)?.[1].toLowerCase();
    if (word === undefined) {
      return [`${nameOf(id)}: this branch removes a line that names it, in ${[...paths].join(', ')}. Write what became of the bug under "${HEADING}" in the Done part, "- ${id}, held: <the check that holds it>", "- ${id}, gone: <the thing that had it>" or "- ${id}, back: <the new bug that holds it>" (Building A Ticket)`];
    }
    return word === BACK && new Set(idsIn(answer).filter((one) => BUG.test(one))).size < 2 ? [`${nameOf(id)}: the Done part says that it is back and names no new bug. File one, and link it in that line (Building A Ticket)`] : [];
  }));
  const others = [...named.keys()].filter((id) => !BUG.test(id));
  console.log(`${NAME}: read ${removed.length} removed lines${bugs.length > 0 ? `, which name ${bugs.length} mended ${bugs.length === 1 ? 'bug, answered' : 'bugs, all answered'}` : ', and none names a mended bug'}`);
  if (others.length > 0) {
    console.log(`Also named: ${others.map(nameOf).join(', ')}`);
  }
}
