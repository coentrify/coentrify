#!/usr/bin/env node
// The Names Check: holds every name a content entry holds linked to its entry, at its first mention in each
// section of every knowledge page, so a reader reaches the entry from any page that names it.
//
// usage: names-check.mjs [--fix]
//
// Run from the root of the project, as a step of the pre-commit hook. The docs folder comes from
// coentrify.json, and the entries stand in content/<kind>/ under it, a file each beside the kind's overview.md.
// An entry's names are its H1 and its "- Also called:" line, and its "- Not:" line lists the phrases that hold
// a name and mean something else, each line split on commas and "and". A name is read in its own case and
// whole, the longest first, and a name that opens with The is read with the as well. The check reads the
// staged text of every knowledge page, and refuses, naming the page, the line and the link to add:
// - a section whose first mention of an entry is no link to the entry, the page's opening a section of its own
// - a link whose whole text is a name and whose target reads no name of its entry: the heading its anchor
//   names, or else its page's title. A link whose target reads a name counts as the first mention
// - a name two entries hold
// - an entry its kind's overview does not link, and a kind with no overview
// Headings, code, a front matter, an image's text, the text of a link to another page, a bare address, an HTML
// tag, a Not phrase and an entry's names on its own page pass. --fix links each first mention in the working tree, and leaves the rest
// for the agent. Any other argument refuses, changing nothing.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { finish, git, isKnowledgePage, project, proseLines, stagedText } from './docs-checks.mjs';
import { headingSlug } from './heading-slug.mjs';

const NAME = 'names';
const FIX_FLAG = '--fix';
const USAGE = 'usage: names-check.mjs [--fix], which holds every name a content entry holds linked to its entry';
const CONTENT_FOLDER = 'content';
const INDEX_PAGE = 'overview.md';
const MARKDOWN = '.md';
const TITLE = /^# (.+?)\s*$/m;
const ALSO_CALLED = /^[-*]\s+Also called:\s*(.+?)\s*$/m;
const NOT = /^[-*]\s+Not:\s*(.+?)\s*$/m;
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
const SEPARATOR = '\0';

const args = process.argv.slice(2);
const fix = args.includes(FIX_FLAG);
if (args.some((arg) => arg !== FIX_FLAG)) {
  console.error(`${NAME}: ${args.join(' ')} is no argument the script takes, and nothing changed. ${USAGE}`);
  process.exit(2);
}

const { docs, standards } = project();
const content = posix.join(docs, CONTENT_FOLDER);
const listed = (output) => output.split(SEPARATOR).filter(Boolean);

// The pages the check reads and how it reads them: the staged text for a check, so the commit is what is held,
// and the working tree for a fix, which writes there.
function source() {
  if (fix) {
    const paths = listed(git(['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', docs])).filter((path) => existsSync(path));
    return { paths: [...new Set(paths)], read: (path) => readFileSync(path, 'utf8') };
  }
  const changed = new Set(listed(git(['diff', '-z', '--name-only', '--', docs])));
  const paths = listed(git(['ls-files', '-z', '--', docs]));
  return { paths, read: (path) => (changed.has(path) || !existsSync(path) ? stagedText(path) : readFileSync(path, 'utf8')) };
}

const split = (value) => (value ? value.replace(/\.$/, '').split(NAMES).map((name) => name.trim()).filter(Boolean) : []);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// A name as a pattern, read whole, The read as the too.
const namePattern = (name) => escape(name).replace(ARTICLE, '[Tt]he ');
const key = (text) => text.replace(/^the /, 'The ');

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
    entries.set(path, { path, kind, address, names: [title, ...split(text.match(ALSO_CALLED)?.[1])], not: split(text.match(NOT)?.[1]) });
  }
}

// Every name, by the entry that holds it. A name two entries hold refuses, and is read as no name.
const holders = new Map();
for (const entry of entries.values()) {
  for (const name of new Set(entry.names.map(key))) {
    holders.set(name, [...(holders.get(name) ?? []), entry]);
  }
}
const named = new Map();
for (const [name, holding] of holders) {
  if (holding.length > 1) {
    problems.push(`${holding.map((entry) => entry.path).join(' and ')} ${holding.length === 2 ? 'both' : 'all'} hold the name ${name}. Keep the name on one entry alone, and give the others a name of their own (Content Template, Names Are Linked)`);
  } else {
    named.set(name, holding[0]);
  }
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
  return text ? named.get(key(text.trim())) : undefined;
}

const byLength = (first, second) => second.length - first.length;
const nameRegex = named.size > 0 ? new RegExp(`(?<![\\w-])(?:${[...named.keys()].sort(byLength).map(namePattern).join('|')})(?![\\w-])`, 'g') : undefined;
const wholeName = named.size > 0 ? new RegExp(`^(?:${[...named.keys()].sort(byLength).map(namePattern).join('|')})$`) : undefined;
const notPhrases = [...new Set([...entries.values()].flatMap((entry) => entry.not))].sort(byLength);
const notRegex = notPhrases.length > 0 ? new RegExp(`(?<![\\w-])(?:${notPhrases.map(namePattern).join('|')})(?![\\w-])`, 'g') : undefined;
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
        const holder = wholeName?.test(text.trim()) ? named.get(key(text.trim())) : undefined;
        events.push({ offset, target, reads: readByTarget(address, page), holder, text: text.trim(), address });
      }
      return blank(whole);
    });
    masked = masked.replace(BARE, blank);
    if (notRegex) {
      masked = masked.replace(notRegex, blank);
    }
    for (const match of masked.matchAll(nameRegex)) {
      events.push({ offset: match.index, mention: named.get(key(match[0])), text: match[0] });
    }
    events.sort((first, second) => first.offset - second.offset);
    for (const event of events) {
      if (!event.mention) {
        if (event.holder && event.holder !== event.target && event.holder !== event.reads && event.holder !== own) {
          problems.push(`${where}: links the name ${event.text} to ${event.address}, and ${event.text} names the entry ${event.holder.address}. Link the name to its entry, or give the link a text of its own (Content Template, Names Are Linked)`);
        }
        const reached = event.target ?? event.reads;
        if (reached && reached !== own) {
          seen.add(reached);
        }
        continue;
      }
      if (event.mention === own || seen.has(event.mention)) {
        continue;
      }
      seen.add(event.mention);
      if (fix) {
        edits.push({ index, ...event });
      } else {
        problems.push(`${where}: names ${event.text} unlinked at its first mention in ${section}. Link it to its entry, [${event.text}](${event.mention.address}), or run names-check.mjs --fix and stage the pages it changes (Content Template, Names Are Linked)`);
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
