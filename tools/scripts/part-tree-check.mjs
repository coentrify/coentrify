#!/usr/bin/env node
// The Part Tree Check: refuses a part tree with a branch that stops before its base.
//
// usage: part-tree-check.mjs [<page>...]
//
// Run from the root of the project. With no page it runs as a step of the pre-commit hook, on each docs page the
// commit adds or changes, records and the archive aside. With pages it reads them as they stand on disk, and prints
// how deep each tree goes and at which bases the work starts, the deepest first.
//
// A tree is the nested list under a heading "Part Tree". Each part with no part under it ends its line with one of
// three: "stands:" and a link to the accepted example, "base:" and its ticket or page, or "open:" and a question.
import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { finish, isDocsPage, isEntryPoint, isUnread, project, stagedChanges, stagedText } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const NAME = 'part-tree';
const RULE = '(Take It Apart Down To The Base)';
const HEADING = /^#{2,6} Part Tree\s*$/;
const ANY_HEADING = /^#{1,6} /;
const FENCE = /^\s*```/;
const PART = /^(\s*)[-*+] (.+)$/;
const END = /^(.*?) - (stands|base|open): (.+)$/;
const ADDRESS = /\]\(([^)#\s]+)[^)]*\)/;
const TICKET = /\b[A-Z]{2,}-\d+\b/;
const WEB = /^https?:\/\//;

// The parts of each tree on a page, each with its line, its name, its depth, its end and whether parts stand under it.
function trees(text) {
  const found = [];
  let tree;
  let fenced = false;
  for (const [index, line] of text.split('\n').entries()) {
    if (FENCE.test(line)) {
      fenced = !fenced;
    } else if (!fenced && ANY_HEADING.test(line)) {
      tree = HEADING.test(line) ? { line: index + 1, parts: [] } : undefined;
      found.push(...(tree ? [tree] : []));
    } else if (!fenced && tree && PART.test(line)) {
      const [, indent, words] = line.match(PART);
      const above = tree.parts.findLast((part) => part.indent < indent.length);
      if (above) {
        above.isLeaf = false;
      }
      const [, name = words, end, proof] = words.match(END) ?? [];
      tree.parts.push({ line: index + 1, indent: indent.length, name: name.trim(), end, proof, depth: (above?.depth ?? 0) + 1, isLeaf: true });
    }
  }
  return found;
}

// Whether a link's page exists, from the page it stands on, or from the docs for an address from the root.
function resolves(address, page, docs) {
  if (WEB.test(address)) {
    return true;
  }
  const path = address.startsWith('/') ? join(docs, address) : posix.join(posix.dirname(page), address);
  return existsSync(path) || existsSync(`${path}.md`);
}

// What is wrong with a part's end, or undefined.
function fault({ name, end, proof, isLeaf }, page, docs) {
  const address = proof?.match(ADDRESS)?.[1];
  if (end === undefined) {
    return isLeaf ? `${name} is where the branch stops, and nothing says that it is a base. Ask on: what is it made of, and does that stand? Then end it with "stands:" and a link to the accepted example, "base:" and its ticket, or "open:" and the question` : undefined;
  }
  if (end === 'stands' && (address === undefined || !resolves(address, page, docs))) {
    return `${name} stands only with a link to its accepted example`;
  }
  if (end === 'base' && !TICKET.test(proof) && (address === undefined || !resolves(address, page, docs))) {
    return `${name} is a base with no ticket or page that makes it`;
  }
  return end === 'open' && !proof.trim().endsWith('?') ? `${name} is open, so its line asks the question, ending in "?"` : undefined;
}

function problemsOf(page, text, docs) {
  return trees(text).flatMap(({ line, parts }) =>
    parts.length === 0
      ? [`${page}:${line}: a part tree with no parts ${RULE}`]
      : parts.flatMap((part) => {
          const wrong = fault(part, page, docs);
          return wrong ? [`${page}:${part.line}: ${wrong} ${RULE}`] : [];
        }),
  );
}

function describe(page, { parts }) {
  const bases = parts.filter(({ end }) => end === 'base').toSorted((one, other) => other.depth - one.depth);
  const open = parts.filter(({ end }) => end === 'open').length;
  const starts = bases.map(({ name, proof }) => `${name} (${proof.match(TICKET)?.[0] ?? proof})`).join(', ');
  return (
    `${NAME}: ${page}: ${parts.length} parts, ${Math.max(...parts.map(({ depth }) => depth))} layers. ` +
    `${starts === '' ? 'Every base stands' : `The work starts at ${starts}`}${open === 0 ? '' : `, with ${open} open ${open === 1 ? 'question' : 'questions'}`}.`
  );
}

if (isEntryPoint(import.meta.url)) {
  const { docs } = project();
  const given = process.argv.slice(2);
  const missing = given.filter((page) => !existsSync(page));
  if (missing.length > 0) {
    console.error(`${NAME}: no page at ${missing.join(', ')}\nusage: part-tree-check.mjs [<page>...]`);
    throw new Exit(2);
  }
  const pages = given.length > 0 ? given : stagedChanges().map(({ path }) => path).filter((path) => isDocsPage(path, docs) && !isUnread(path, docs));
  const read = pages.map((page) => [page, given.length > 0 ? readFileSync(page, 'utf8') : stagedText(page)]);
  const problems = read.flatMap(([page, text]) => problemsOf(page, text, docs));
  if (given.length > 0 && problems.length === 0) {
    for (const [page, text] of read) {
      for (const tree of trees(text)) {
        console.log(describe(page, tree));
      }
    }
  }
  finish(NAME, problems);
}
