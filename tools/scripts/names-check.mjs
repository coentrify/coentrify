#!/usr/bin/env node
// The Names Check: holds every name a content entry holds linked to its entry, at its first mention in each
// section of every knowledge page, so a reader reaches the entry from any page that names it.
//
// usage: names-check.mjs [--fix | --worktree]
//
// Run from the root of the project, as a step of the pre-commit hook. The docs folder comes from
// coentrify.json, and the entries stand in content/<kind>/ under it, a file each beside the kind's overview.md.
// An entry's names are its H1 and its aliases on its "- Also called:" line, and its "- Not:" line lists the
// phrases that hold a name and mean something else, each line split on commas and "and", a note in brackets
// set aside. A title is read in its own case and whole, a title that opens with The read with the as well. An
// alias is read whole, without its leading the: in any case when it is written in lower case, and in its own case
// when it holds a capital, a proper name or a title such as the Director. A Not phrase is read in any case. The
// longest name is read first. The check reads the
// staged text of every knowledge page, and refuses, naming the page, the line and the link to add:
// - a section whose first mention of an entry is no link to the entry, the page's opening a section of its own,
//   or a page whose first mention is no link, for an entry whose "- Linked: once per page" line marks a key
//   person named on most pages
// - a link whose whole text is a name and whose target reads no name of its entry: the heading its anchor
//   names, or else its page's title. A link whose target reads a name counts as the first mention
// - a name two entries hold
// - an entry its kind's overview does not link, and a kind with no overview
// Headings, code, a front matter, an image's text, the text of a link to another page, a bare address, an HTML
// tag, a Not phrase and an entry's names on its own page pass. --fix links each first mention in the working tree, and leaves the rest
// for the agent. --worktree reads the working tree's pages, untracked ones that git does not ignore included, writes
// nothing and never reads the index, so a builder that must not stage runs it before handing over, and its pass
// names the count of pages it read. Any other argument refuses, changing nothing. A check on a commit that touches no page under
// the docs, and not coentrify.json, ends at once.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { finish, git, isKnowledgePage, project, proseLines, stagedText, stagesAny } from './docs-checks.mjs';
import { headingSlug } from './heading-slug.mjs';
import { Exit } from './exit.mjs';

const NAME = 'names';
const FIX_FLAG = '--fix';
const WORKTREE_FLAG = '--worktree';
const USAGE = 'usage: names-check.mjs [--fix | --worktree], which holds every name a content entry holds linked to its entry';
const CONTENT_FOLDER = 'content';
const INDEX_PAGE = 'overview.md';
const MARKDOWN = '.md';
const TITLE = /^# (.+?)\s*$/m;
const ALSO_CALLED = /^[-*]\s+Also called:\s*(.+?)\s*$/m;
const NOT = /^[-*]\s+Not:\s*(.+?)\s*$/m;
const LINKED = /^[-*]\s+Linked:\s*(.+?)\s*$/m;
const ONCE_PER_PAGE = /^once per page\.?$/i;
const NAMES = /, | and /;
const SECTION = /^##\s+(.+?)\s*#*\s*$/;
const ANY_HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const HEADING = /^#{1,6}\s/;
const FENCE = '```';
const FRONT_MATTER = '---';
const BARE = /<[^>\n]*>|[a-z][a-z0-9+.-]*:\/\/\S+/gi;
const LINK = /(!?)\[([^\]]*)\]\(([^)\s]*)[^)]*\)/g;
const OUTSIDE = /^[a-z][a-z0-9+.-]*:/i;
const ARTICLE = /^The /;
const LEADING_THE = /^the\s+/i;
const NOTE = /\s*\([^)]*\)/g;
const SEPARATOR = '\0';

const args = process.argv.slice(2);
const fix = args.includes(FIX_FLAG);
const worktree = args.includes(WORKTREE_FLAG);
if (args.some((arg) => arg !== FIX_FLAG && arg !== WORKTREE_FLAG) || (fix && worktree)) {
  console.error(`${NAME}: ${args.join(' ')} is no argument the script takes, and nothing changed. ${USAGE}`);
  throw new Exit(2);
}

const { docs, standards } = project();
if (!fix && !worktree && !stagesAny({ folders: [docs], files: ['coentrify.json'] })) {
  throw new Exit(0);
}
const content = posix.join(docs, CONTENT_FOLDER);
const listed = (output) => output.split(SEPARATOR).filter(Boolean);

// The pages the check reads and how it reads them: the staged text for a check, so the commit is what is held,
// and the working tree for a fix, which writes there, and for a builder's run with --worktree.
function source() {
  if (fix || worktree) {
    const paths = listed(git(['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', docs])).filter((path) => existsSync(path));
    return { paths: [...new Set(paths)], read: (path) => readFileSync(path, 'utf8') };
  }
  const changed = new Set(listed(git(['diff', '-z', '--name-only', '--', docs])));
  const paths = listed(git(['ls-files', '-z', '--', docs]));
  return { paths, read: (path) => (changed.has(path) || !existsSync(path) ? stagedText(path) : readFileSync(path, 'utf8')) };
}

const split = (value) => (value ? value.replace(NOTE, '').replace(/\.$/, '').split(NAMES).map((name) => name.trim()).filter(Boolean) : []);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Every letter read in either case.
const anyCase = (text) => text.replace(/[A-Za-z]/g, (letter) => `[${letter.toUpperCase()}${letter.toLowerCase()}]`);
// A title as a pattern, read in its own case and whole, The read as the too.
const titlePattern = (title) => escape(title).replace(ARTICLE, '[Tt]he ');
// Whether an alias keeps its own case: one written with a capital is a proper name or a title.
const ownCase = (alias) => /[A-Z]/.test(alias);
// An alias as a pattern, read whole, with or without a the before it, in any case when it is written in lower
// case, and in its own case when it holds a capital.
const aliasPattern = (alias) => `(?:[Tt]he )?${ownCase(alias) ? escape(alias) : anyCase(escape(alias))}`;
const key = (text) => text.trim().replace(/^the /, 'The ');
// A name as two entries could share it: in lower case, without its leading the.
const plain = (text) => text.trim().replace(LEADING_THE, '').toLowerCase();

// The page a link's address names, from the wiki's root or beside the page, with or without .md, its anchor
// set aside.
function linkedPage(address, page) {
  const path = address.split('#')[0];
  if (!path || OUTSIDE.test(path)) {
    return undefined;
  }
  const base = path.startsWith('/') ? posix.join(docs, path) : posix.join(posix.dirname(page), path);
  return base.endsWith(MARKDOWN) ? base : `${base}${MARKDOWN}`;
}

const { paths, read } = source();
const tracked = new Set(paths);
const problems = [];

// The entries of every kind, content/<kind>/<entry>.md, and the overview of each kind.
const entries = new Map();
const overviews = new Map();
for (const path of paths.filter((candidate) => candidate.startsWith(`${content}/`) && candidate.endsWith(MARKDOWN))) {
  const parts = path.slice(content.length + 1).split('/');
  if (parts.length !== 2) {
    continue;
  }
  const [kind, file] = parts;
  if (file === INDEX_PAGE) {
    overviews.set(kind, path);
    continue;
  }
  const text = read(path);
  const title = text.match(TITLE)?.[1];
  if (title) {
    const address = `/${posix.join(CONTENT_FOLDER, kind, file.slice(0, -MARKDOWN.length))}`;
    const aliases = split(text.match(ALSO_CALLED)?.[1]).map((alias) => alias.replace(LEADING_THE, ''));
    const linked = text.match(LINKED)?.[1];
    if (linked !== undefined && !ONCE_PER_PAGE.test(linked)) {
      problems.push(`${path}: its Linked line reads "${linked}", and the line takes once per page alone, for a key person named on most pages (Content Template, An Entry)`);
    }
    entries.set(path, { path, kind, address, title, aliases, not: split(text.match(NOT)?.[1]), oncePerPage: ONCE_PER_PAGE.test(linked ?? '') });
  }
}

// Every name, by the entry that holds it, in lower case and without its leading the. A name two entries hold
// refuses, and is read as no name.
const holders = new Map();
for (const entry of entries.values()) {
  for (const name of [entry.title, ...entry.aliases]) {
    const found = holders.get(plain(name)) ?? { name, holding: new Set() };
    holders.set(plain(name), { ...found, holding: found.holding.add(entry) });
  }
}
const shared = new Set();
for (const [name, { name: written, holding }] of holders) {
  if (holding.size > 1) {
    shared.add(name);
    problems.push(`${[...holding].map((entry) => entry.path).join(' and ')} ${holding.size === 2 ? 'both' : 'all'} hold the name ${written}, read in any case. Keep the name on one entry alone, and give the others a name of their own (Content Template, Names Are Linked)`);
  }
}
const titles = new Map();
const aliases = new Map();
for (const entry of entries.values()) {
  if (!shared.has(plain(entry.title))) {
    titles.set(key(entry.title), entry);
  }
  for (const alias of entry.aliases.filter((name) => !shared.has(plain(name)))) {
    aliases.set(plain(alias), { entry, alias });
  }
}
// The entry a name names: a title in its own case, or else an alias, in its own case where it holds a capital.
function lookup(text) {
  const found = aliases.get(plain(text));
  const asWritten = found && (!ownCase(found.alias) || text.trim().replace(LEADING_THE, '') === found.alias);
  return titles.get(key(text)) ?? (asWritten ? found.entry : undefined);
}

// Every entry its kind's overview links.
for (const [kind, holding] of Object.entries(Object.groupBy(entries.values(), (entry) => entry.kind))) {
  const overview = overviews.get(kind);
  if (!overview) {
    problems.push(`${posix.join(content, kind)} has no ${INDEX_PAGE}. Give the kind an overview with its fields and a line per entry (Content Template, The Overview)`);
    continue;
  }
  const linked = new Set([...read(overview).matchAll(LINK)].map((link) => linkedPage(link[3], overview)));
  for (const entry of holding.filter((candidate) => !linked.has(candidate.path))) {
    problems.push(`${overview} leaves out the entry ${entry.path}. Add a line with its link, ${entry.address}, and one line of description (Content Template, The Overview)`);
  }
}

// The headings of a page by their anchors, slugged the way GitHub slugs them, a repeated one numbered, and its
// H1 as its title.
const headings = new Map();
function headingsOf(path) {
  if (!headings.has(path)) {
    const anchors = new Map();
    const counts = new Map();
    let title;
    let inCode = false;
    for (const line of (tracked.has(path) ? read(path) : '').split('\n')) {
      if (line.trimStart().startsWith(FENCE)) {
        inCode = !inCode;
      }
      const heading = inCode ? null : line.match(ANY_HEADING);
      if (heading) {
        title ??= heading[1] === '#' ? heading[2] : undefined;
        const slug = headingSlug(heading[2]);
        const count = counts.get(slug) ?? 0;
        anchors.set(count === 0 ? slug : `${slug}-${count}`, heading[2]);
        counts.set(slug, count + 1);
      }
    }
    headings.set(path, { anchors, title });
  }
  return headings.get(path);
}

// The entry whose name a link's target reads: the heading its anchor names, or else its page's title.
function readByTarget(address, page) {
  const [path, anchor] = address.split('#');
  const linked = path ? linkedPage(path, page) : page;
  if (!linked) {
    return undefined;
  }
  const { anchors, title } = headingsOf(linked);
  const text = anchor === undefined ? title : anchors.get(anchor);
  return text ? lookup(text) : undefined;
}

const byLength = (first, second) => second.length - first.length;
const patterns = [
  ...[...titles.keys()].map((title) => [title, titlePattern(title)]),
  ...[...aliases.values()].map(({ alias }) => [alias, aliasPattern(alias)]),
]
  .sort(([first], [second]) => byLength(first, second))
  .map(([, pattern]) => pattern)
  .join('|');
const nameRegex = patterns ? new RegExp(`(?<![\\w-])(?:${patterns})(?![\\w-])`, 'g') : undefined;
const wholeName = patterns ? new RegExp(`^(?:${patterns})$`) : undefined;
const notPhrases = [...new Set([...entries.values()].flatMap((entry) => entry.not))].sort(byLength);
const notRegex = notPhrases.length > 0 ? new RegExp(`(?<![\\w-])(?:${notPhrases.map((phrase) => anyCase(escape(phrase))).join('|')})(?![\\w-])`, 'g') : undefined;
const blank = (text) => ' '.repeat(text.length);

let fixedMentions = 0;
let fixedPages = 0;
const pages = nameRegex ? paths.filter((path) => isKnowledgePage(path, docs, standards)) : [];
for (const page of pages) {
  const own = entries.get(page);
  const text = read(page);
  const lines = text.split('\n');
  const prose = new Map(proseLines(text));
  const edits = [];
  let section = "the page's opening";
  let seen = new Set();
  // An entry linked once per page counts as seen for the whole page.
  const pageSeen = new Set();
  const seenFor = (entry) => (entry.oncePerPage ? pageSeen : seen);
  let inCode = false;
  let inFront = lines[0] === FRONT_MATTER;
  lines.forEach((line, index) => {
    if (inFront) {
      inFront = index === 0 || line !== FRONT_MATTER;
      return;
    }
    if (line.trimStart().startsWith(FENCE)) {
      inCode = !inCode;
      return;
    }
    const heading = line.match(SECTION);
    if (inCode || heading || HEADING.test(line)) {
      if (heading && !inCode) {
        section = `the section ${heading[1]}`;
        seen = new Set();
      }
      return;
    }
    const where = `${page}:${index + 1}`;
    const events = [];
    let masked = prose.get(index + 1) ?? line;
    masked = masked.replace(LINK, (whole, image, text, address, offset) => {
      if (!image) {
        const target = entries.get(linkedPage(address, page));
        const holder = wholeName?.test(text.trim()) ? lookup(text) : undefined;
        events.push({ offset, target, reads: readByTarget(address, page), holder, text: text.trim(), address });
      }
      return blank(whole);
    });
    masked = masked.replace(BARE, blank);
    if (notRegex) {
      masked = masked.replace(notRegex, blank);
    }
    for (const match of masked.matchAll(nameRegex)) {
      events.push({ offset: match.index, mention: lookup(match[0]), text: match[0] });
    }
    events.sort((first, second) => first.offset - second.offset);
    for (const event of events) {
      if (!event.mention) {
        if (event.holder && event.holder !== event.target && event.holder !== event.reads && event.holder !== own) {
          problems.push(`${where}: links the name ${event.text} to ${event.address}, and ${event.text} names the entry ${event.holder.address}. Link the name to its entry, or give the link a text of its own (Content Template, Names Are Linked)`);
        }
        const reached = event.target ?? event.reads;
        if (reached && reached !== own) {
          seenFor(reached).add(reached);
        }
        continue;
      }
      if (event.mention === own || seenFor(event.mention).has(event.mention)) {
        continue;
      }
      seenFor(event.mention).add(event.mention);
      if (fix) {
        edits.push({ index, ...event });
      } else {
        problems.push(`${where}: names ${event.text} unlinked at its first mention ${event.mention.oncePerPage ? 'on the page' : `in ${section}`}. Link it to its entry, [${event.text}](${event.mention.address}), or run names-check.mjs --fix and stage the pages it changes (Content Template, Names Are Linked)`);
      }
    }
  });
  if (edits.length > 0) {
    for (const { index, offset, text, mention } of edits.sort((first, second) => second.index - first.index || second.offset - first.offset)) {
      const line = lines[index];
      lines[index] = `${line.slice(0, offset)}[${text}](${mention.address})${line.slice(offset + text.length)}`;
    }
    writeFileSync(page, lines.join('\n'));
    fixedMentions += edits.length;
    fixedPages += 1;
  }
}

if (fix) {
  console.log(`${NAME}: linked ${fixedMentions} first mention${fixedMentions === 1 ? '' : 's'} on ${fixedPages} page${fixedPages === 1 ? '' : 's'}`);
}
finish(NAME, problems);
if (worktree) {
  console.log(`${NAME}: read ${paths.length} page${paths.length === 1 ? '' : 's'} of the working tree, untracked included`);
}
