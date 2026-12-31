# Anchor Check

The base script of a check that holds every link to a page of the docs and its anchor to a heading on its target page, and a ticket's `go` and `feedback` fields to the log, and its spec ([Request Log](../../standards/records/request-log.md)).

## The Base Script

- `tools/scripts/anchor-check.mjs` in the installed package is the check. A project's pre-commit hook runs `node node_modules/coentrify/src/tools/scripts/anchor-check.mjs`, so an update brings every change to the check.
- A project that needs a check of its own marks `anchor-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- In the pre-commit hook, beside the hygiene checks, on every commit that stages a file it reads: a page under the docs or the standards, a deleted one included, or `coentrify.json`. Any other commit ends the check at once.
- The check reads the docs as the commit leaves them, from git's index, and refuses with a message that names the file, the line, the link and the fix.
- The check also reads the project's own pages under the standards: the decisions, every standard `coentrify.json` marks customized, and every standard of the project's own. A tracked standard stays out, since coentrify checks its source.

## What It Does

- A link with an anchor to a page of the docs, from the wiki's root, by a relative path, or within its own page, lands on a heading of its target: one heading slugs to the anchor the way GitHub slugs it, lower case, punctuation dropped and spaces as dashes, with a repeated heading numbered `-1`, `-2` and on.
- A link to a log entry, `/records/log/<date>#<hhmm>`, needs that day's log, and an entry heading that slugs to the anchor. The check's refusal names the fix: read the entry's heading back, `## 12:57` as `#1257`.
- A page git does not track yet holds no link, by its path or by a ticket's id, since the branch would stand with a dead one. The refusal names the page as uncommitted, and the way on: commit both together, or leave the link out until the page is in.
- An open change of a tracked page counts for nothing, a heading it adds or takes away included.
- The request log is read as it stands in the working tree, since its entries stay open until they land. A page git ignores is read there too, since no commit ever takes it.
- In a worktree, a log entry is also found in the main checkout's working tree, since the records stay open there until they land ([A Turn's Records Land Together](../../standards/commits/a-turns-records-land-together.md)).
- A ticket's `go` and `feedback` fields, `<date>#<hhmm>`, are held to the log the same way as a link to a log entry.
- A link to a ticket by its id, `/tickets/<ID>#<anchor>`, lands on a heading of the page whose front matter carries the id, open or archived, the way the wiki resolves it. A link to an id no page carries refuses, naming the id, with or without an anchor.
- A link to a page, with or without an anchor, needs its page in the commit or before it, resolved the way the wiki resolves it: by its path, with `.md` or `.html`, or as a folder's `index.md` or `overview.md`. A dead link is refused in the commit that makes it, so a docs commit needs no wiki build for its links.
- A link from the wiki's root resolves under the docs first, then under the project's root, where the wiki serves the standards and any other root page, with `/` as the front page. A link with no page in either place refuses. A copy of the standards under the docs that git ignores is passed over, since it falls behind the standards after an update.
- The refusal names the file, the line, the link, the page it looked for and the fix: point the link at a page that exists, or create the page.
- A link to a file other than a page, such as an image or a video, passes unread, and so do a link to another site and a relative link that leaves the project.
- A link in code is read as code, in a code span that a line break splits inside a paragraph included, as markdown reads it. A blank line, a heading, a list item, a quote or a table row ends the paragraph, so a lone backtick before one opens no span.

## The Check

- A link to `/records/log/2026-10-25#1257` passes against a log with `## 12:57`.
- The same link refuses against a log whose entry is `## 12:55`, and the refusal names the read-back.
- A link to a day with no log refuses.
- A staged page that links a page and a ticket git does not track refuses, naming both, and passes once all are staged.
- A staged link to a heading passes while the change that takes the heading away stays open, and refuses once it is staged, though the heading stands in the working tree again.
- A dead link in the staged text refuses, though a later edit took it out.
- A link to an entry of an open log passes, and so does one to a page git ignores.
- In a worktree, a link to `/records/log/2026-10-25#1257` passes against `## 12:57` open in the main checkout's log, and refuses where neither log holds it.
- A link to the second `## 12:57` of a day, `#1257-1`, passes.
- A `go: 2026-10-23#1405` passes against `## 14:05`, and refuses against a log without it. A `feedback` field holds the same.
- A link to `/features/upload#retries` passes against a page with `## Retries`, and refuses once the heading is gone.
- A link to `/tickets/HEAL-17#issue-for-coentrify` passes against an archived page of HEAL-17 with `## Issue For Coentrify`, and refuses once the heading is gone.
- A link to `/tickets/HEAL-999#done`, an id no page carries, refuses, naming the id.
- A link from `standards/decisions.md` to a heading that does not exist refuses, and so does one from a customized standard or one of the project's own, while a tracked standard with the same link passes.
- A link to another site with an anchor passes unread.
- A link to `/features/upload` with no page there refuses, naming `docs/features/upload` and the fix, and so does `upload.md#retries`.
- A link to an existing page passes by its path, its `.md` and `.html` names, its folder's `overview.md` or `index.md`, and an escaped name.
- An image, a video in the public folder, another site and a relative link out of the project pass unread.
- A link to `/standards/commits/gone` with no page there refuses, naming `docs/standards/commits/gone` and `standards/commits/gone`. `/standards/commits/commits` and its `#size` pass against `standards/commits/commits.md` with `## Size`, and `/` passes against the docs' `index.md`.
- With a stale copy of the standards under the docs that git ignores, a link to `/standards/commits/commits#size` passes against the standard's own `## Size`, and a link to a heading or a page only the copy has refuses.
- A link to `/tickets/HEAL-999` without an anchor, an id no page carries, refuses.
- A commit of code passes with a dead link already on a page, and a commit that deletes a linked page refuses.
- A list item whose code span opens with `` `Feature: [Add A`` on one line and closes after `` Search Box](/features/gone)` `` on the next passes. A link to a missing page after the closing backtick refuses, and so does one after a lone backtick and a blank line.
