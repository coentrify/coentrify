# Work Tags

The base script that turns a ticket's tags into the standards its work must follow, and its spec ([Work Names Its Standards](../../standards/behavior/work-names-its-standards.md)).

## Parts

- The Base Script - its three uses
- Where The Sets Stand - the page and the project's own
- The Hook - what a read of a ticket answers
- The Commit Step - what a commit refuses
- The Check - the cases

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/work-tags.mjs <tag...>`, run from the root of the project, prints the path of each standard the tags name, each once. Without a tag it prints every tag with its set. An unknown tag refuses and names the known ones.
- `work-tags.mjs hook` is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `PostToolUse` hook on the matcher `Read|Bash`.
- `work-tags.mjs --staged` is a pre-commit step.
- Another app builds the hook from this spec, and a project that needs a script of its own marks `work-tags` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.

## Where The Sets Stand

- The table of the project's own copy of Work Names Its Standards holds the sets: a tag in code per row, and its standards as links. A standard the project did not adopt has lost its link there, and is never named.
- `tags` in `coentrify.json` holds the project's own: a list of paths per tag, which adds to the table's set or makes a new one.
- The file name of any standard, such as `parse-at-the-boundary`, is a tag that names that standard.

## The Hook

- A read of a ticket, by the Read tool or by a command that shows files, such as `cat` or `sed`, answers with one line of `additionalContext`: the standards of the ticket's tags, to read in full first.
- A ticket is a page whose front matter holds an `id` of a ticket's type, a game's Game and Lore tickets included. An epic, a story, an archived ticket and any other page get no line.
- A ticket with its go and no `tags` is named, with the known tags. A ticket without a go gets no line, and neither does `tags: none`.
- An unknown tag is named, with the known ones.
- The files are found from the ticket up, so a ticket in a worktree is answered by the worktree's own.
- The hook reminds and never refuses.

## The Commit Step

- A commit that adds or changes an open ticket with an unknown tag refuses, naming the ticket, the tag and the known ones.
- A ticket without tags passes, since a ticket may be filed before it is refined.

## The Check

- Two tags that share a standard print it once, and a standard's file name prints that standard.
- No tag prints every tag with its set, `-` for a set whose standards the project did not adopt.
- `buton` refuses and names the known tags.
- A set in `coentrify.json` adds to the table's set, and a new tag there makes one.
- A tagged ticket read by the Read tool, by `cat` and by `sed` after a `cd` answers with its standards.
- A ticket with its go and no tags is named. One without a go, and one tagged `none`, get no line.
- A Game and a Lore ticket are answered and refused like any other, and an epic and a story get no line.
- A page that is no ticket, an archived ticket, a `git add` of a ticket and a missing file get no line.
- A ticket read in a worktree is answered from the worktree.
- A commit of a ticket with an unknown tag refuses, and one with known tags or none passes.
- A project without the page and without sets of its own gets no line and passes each commit.
