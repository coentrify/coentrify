#!/usr/bin/env node
// The Anchor Check: holds every link's anchor to a heading on its target page, and a ticket's go and feedback
// fields to the request log.
//
// usage: anchor-check.mjs
//
// Run from the root of the project, as a step of the pre-commit hook. It reads the docs in the working tree,
// the way the wiki build does, from the docs folder coentrify.json names, which is also the wiki's root.
//
// - A link with an anchor to a page of the docs, from the wiki's root, by a relative path or within its own
//   page, lands on a heading of its target, slugged the way GitHub slugs it, a repeated heading numbered -1,
//   -2 and on.
// - A link to a log entry, /records/log/<date>#<hhmm>, needs that day's log and an entry heading that slugs
//   to the anchor, and its refusal names the read-back, ## 12:57 as #1257.
// - In a worktree, a log entry is found in the main checkout's working tree as well, where the open entries are.
// - A ticket's go and feedback fields, <date>#<hhmm>, are held to the log the same way as such a link.
// - A link to a ticket by its id, /tickets/<ID>#<anchor>, lands on a heading of the page whose front matter
//   carries the id, open or archived, the way the wiki resolves it, and a link to an id no page carries refuses.
// - A link to a page of the docs, with or without an anchor, needs its page, resolved the way the wiki
//   resolves it: by its path, with .md or .html, or as a folder's index.md or overview.md. A link to an id no
//   page carries refuses as well.
// - A link from the wiki's root resolves the way the wiki resolves it: under the docs first, then under the
//   project's root, where the wiki serves the standards and any other root page, with / as the front page. A copy
//   of the standards under the docs that git ignores is passed over, since it falls behind the standards.
// - A link to a file other than a page, such as an image, a link to another site and a relative link that
//   leaves the project pass unread.
// - A commit that touches no page under the docs or the standards, and not coentrify.json, ends the check at once.
// - The project's own pages under the standards are read as well: the decisions, every standard coentrify.json
//   marks customized, and every standard of the project's own. A tracked standard stays out, since coentrify
//   checks its source.
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { finish, git, isDocsPage, project, proseLines, stagesAny } from './docs-checks.mjs';
import { headingSlug } from './heading-slug.mjs';
import { Exit } from './exit.mjs';

const NAME = 'anchors';
const LINK = /\]\(([^)\s#]*)(?:#([^)\s]+))?\)/g;
const OUTSIDE = /^[a-z][a-z0-9+.-]*:/i;
const HEADING = /^#{1,6}\s+(.+?)\s*#*\s*$/;
const LOG_FOLDER = 'records/log';
const LOG_LINK = /^\/?records\/log\/(\d{4}-\d{2}-\d{2})(?:\.md)?$/;
const TICKETS_FOLDER = 'development';
const TICKET_LINK = /^\/tickets\/([A-Z][A-Z0-9]*-\d+)$/;
const ID_FIELD = /^id:\s*([A-Z][A-Z0-9]*-\d+)\s*$/m;
const TICKET_FIELD = /^(go|feedback):\s*(\d{4}-\d{2}-\d{2})#(\S+)\s*$/;
const FRONT_MATTER = '---';
const ENTRY = /^##\s+(\d{1,2}):(\d{2})\b/;
const MARKDOWN = '.md';
const HTML = '.html';
const EXTENSION = /\.[A-Za-z0-9]+$/;
const FOLDER_PAGES = ['index.md', 'overview.md'];
const FENCE = '```';

const { docs, standards, modules } = project();
if (!stagesAny({ folders: [docs, standards], files: ['coentrify.json'] })) {
  throw new Exit(0);
}
const DECISIONS = 'decisions.md';
const INDEX_PAGE = 'overview.md';
const CUSTOMIZED = 'customized';

// A page under the standards the project writes: the decisions, a customized standard or one of its own.
function isOwnStandard(path) {
  const inside = path.slice(standards.length + 1);
  if (inside === DECISIONS) {
    return true;
  }
  const [module, file, ...rest] = inside.split('/');
  if (rest.length > 0 || file === undefined || file === INDEX_PAGE) {
    return false;
  }
  const state = modules[module]?.[file.slice(0, -MARKDOWN.length)];
  return state === undefined || state === CUSTOMIZED;
}
const ids = new Map();

// Every heading's anchor on a page, a repeated one numbered.
function anchorsOf(page) {
  if (!ids.has(page)) {
    const found = new Set();
    const seen = new Map();
    let inCode = false;
    for (const line of readFileSync(page, 'utf8').split('\n')) {
      if (line.trimStart().startsWith(FENCE)) {
        inCode = !inCode;
      }
      const heading = inCode ? null : line.match(HEADING);
      if (heading) {
        const slug = headingSlug(heading[1]);
        const count = seen.get(slug) ?? 0;
        found.add(count === 0 ? slug : `${slug}-${count}`);
        seen.set(slug, count + 1);
      }
    }
    ids.set(page, found);
  }
  return ids.get(page);
}

// A link's address with its escapes read, such as %20 for a space, or as written where it holds a bare %.
function decoded(address) {
  try {
    return decodeURI(address);
  } catch {
    return address;
  }
}

// The paths a link's address may name, in the order the wiki resolves them: from the wiki's root, the docs
// first and then the project's root, where the wiki serves the standards and any other root page; beside the
// page otherwise.
function bases(address, page) {
  return address.startsWith('/') ? [posix.join(docs, address), posix.join('.', address)] : [posix.join(posix.dirname(page), address)];
}

// Whether a path lies in a copy of the standards under the docs that git ignores, which a wiki may make for
// itself and which falls behind the standards.
const COPY = posix.join(docs, standards);
const copyIsIgnored = existsSync(COPY) && git(['ls-files', '--cached', '--others', '--exclude-standard', '--', COPY]) === '';
const inIgnoredCopy = (path) => copyIsIgnored && path.startsWith(`${COPY}/`);

// The page a link's address names, with or without .md, by its .html name, or as a folder's index or overview,
// or undefined when no page has it.
function target(address, page) {
  for (const path of bases(address, page).filter((base) => !inIgnoredCopy(base))) {
    const stem = path.endsWith(HTML) ? path.slice(0, -HTML.length) : path;
    const found = [stem, `${stem}${MARKDOWN}`, ...FOLDER_PAGES.map((file) => posix.join(stem, file))].find(
      (candidate) => existsSync(candidate) && statSync(candidate).isFile() && candidate.endsWith(MARKDOWN),
    );
    if (found) {
      return found;
    }
  }
  return undefined;
}

// A link the check reads no further when its page is missing: a file other than a page, and a relative link
// that leaves the project.
function unread(address, page) {
  const [path] = bases(address, page);
  const extension = path.match(EXTENSION)?.[0];
  return (extension !== undefined && extension !== MARKDOWN && extension !== HTML) || path === '..' || path.startsWith('../');
}

// The root of the main checkout, which a worktree shares its git folder with, or none in the main checkout.
function mainCheckout() {
  const root = dirname(git(['rev-parse', '--path-format=absolute', '--git-common-dir']).trim());
  return realpathSync(root) === realpathSync(process.cwd()) ? undefined : root;
}
const MAIN = mainCheckout();

// The day's log in the working tree, and in a worktree the main checkout's as well, where the open entries are.
function logsOf(date) {
  const log = posix.join(docs, LOG_FOLDER, `${date}${MARKDOWN}`);
  return [log, ...(MAIN ? [join(MAIN, log)] : [])].filter((path) => existsSync(path));
}

// The entries of a day's log, read back the way a link names them, for a refusal that shows the fix.
function readBack(log) {
  return proseLines(readFileSync(log, 'utf8'))
    .map(([, line]) => line.match(ENTRY))
    .filter(Boolean)
    .map((entry) => `## ${entry[1]}:${entry[2]} as #${entry[1]}${entry[2]}`);
}

function checkLogEntry(where, date, anchor) {
  const logs = logsOf(date);
  if (logs.length === 0) {
    return `${where}: names the log entry ${date}#${anchor}, and the request log has no page for ${date}. Link a day the log holds (Anchor Check)`;
  }
  if (logs.some((log) => anchorsOf(log).has(anchor))) {
    return undefined;
  }
  const entries = logs.flatMap(readBack);
  return `${where}: names the log entry ${date}#${anchor}, which no heading of ${logs.join(' or ')} slugs to. Read the entry's heading back${entries.length ? `: ${entries.join(', ')}` : ''} (Anchor Check)`;
}

// The page of every id the development docs carry in a front matter, open or archived.
function ticketPages(pages) {
  const found = new Map();
  for (const page of pages.filter((path) => path.startsWith(`${posix.join(docs, TICKETS_FOLDER)}/`))) {
    const text = readFileSync(page, 'utf8');
    if (text.startsWith(`${FRONT_MATTER}\n`)) {
      const front = text.slice(FRONT_MATTER.length + 1, text.indexOf(`\n${FRONT_MATTER}`, FRONT_MATTER.length));
      const id = front.match(ID_FIELD)?.[1];
      if (id) {
        found.set(id, page);
      }
    }
  }
  return found;
}

const problems = [];
const inStandards = (path) => path.startsWith(`${standards}/`);
const pages = [...new Set(git(['ls-files', '--cached', '--others', '--exclude-standard', '--', docs, standards]).split('\n'))]
  .filter((path) => path && path.endsWith(MARKDOWN) && existsSync(path))
  .filter((path) => (inStandards(path) ? isOwnStandard(path) : isDocsPage(path, docs)));
const tickets = ticketPages(pages);

for (const page of pages) {
  const text = readFileSync(page, 'utf8');
  for (const [number, line] of proseLines(text)) {
    for (const [, written, anchor] of line.matchAll(LINK)) {
      if (OUTSIDE.test(written) || (written === '' && anchor === undefined)) {
        continue;
      }
      const address = decoded(written);
      const where = `${page}:${number}`;
      const shown = anchor === undefined ? address : `${address}#${anchor}`;
      const log = address.match(LOG_LINK);
      if (log && anchor !== undefined) {
        const problem = checkLogEntry(where, log[1], anchor);
        if (problem) {
          problems.push(problem);
        }
        continue;
      }
      const ticket = address.match(TICKET_LINK);
      if (ticket) {
        const ticketPage = tickets.get(ticket[1]);
        if (!ticketPage) {
          problems.push(`${where}: links ${shown}, and no page of the tickets carries the id ${ticket[1]}. Link an id a ticket, a story or an epic carries (Anchor Check)`);
        } else if (anchor !== undefined && !anchorsOf(ticketPage).has(anchor)) {
          problems.push(`${where}: links ${shown}, which names no heading of ${ticketPage}. Link a heading the page has, slugged the way GitHub slugs it (Anchor Check)`);
        }
        continue;
      }
      const linked = address === '' ? page : target(address, page);
      if (!linked) {
        if (!unread(address, page)) {
          problems.push(`${where}: links ${shown}, and no page stands at ${bases(address, page).join(' or ')}. Point the link at a page that exists, or create the page (Anchor Check)`);
        }
      } else if (anchor !== undefined && !anchorsOf(linked).has(anchor)) {
        problems.push(`${where}: links ${shown}, which names no heading of ${linked}. Link a heading the page has, slugged the way GitHub slugs it (Anchor Check)`);
      }
    }
  }
  const inTickets = page.startsWith(`${posix.join(docs, TICKETS_FOLDER)}/`);
  const lines = text.split('\n');
  if (inTickets && lines[0] === FRONT_MATTER) {
    for (let index = 1; index < lines.length && lines[index] !== FRONT_MATTER; index += 1) {
      const field = lines[index].match(TICKET_FIELD);
      if (field) {
        const problem = checkLogEntry(`${page}:${index + 1}, ${field[1]}`, field[2], field[3]);
        if (problem) {
          problems.push(problem);
        }
      }
    }
  }
}

finish(NAME, problems);
