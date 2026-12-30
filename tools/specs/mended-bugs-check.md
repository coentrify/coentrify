# Mended Bugs Check

The base script of a check that holds a branch to a word on each mended bug it removes a line of, and its spec ([Building A Ticket](../../standards/tickets-workflow/building-a-ticket.md#definition-of-done)).

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/mended-bugs-check.mjs`, run from the root of a project that tracks tickets, reads the branch that is checked out. With a branch as its argument, it reads that one.
- The landing runs the check on the branch before the merge ([Landing](landing.md#merge)), and the builder runs it before handing the branch over.
- A project that needs a check of its own marks `mended-bugs-check` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Reads

- The lines the branch takes out of the code since it left the trunk, and the ids of the tickets they name, in any case, such as `BUG-12` in a comment or `@bug-12` in a case's title.
- The docs and every other page are no code, so their lines are not read.
- A ticket that an added line names again is left out, since the line has moved. So is a ticket the branch's own commits are for.

## What It Asks

- Each bug left over needs a line under `### Mended Bugs` in the Done part of a page the branch changes, which opens with the bug and says one of three words.
- Held: another check covers it, named.
- Gone: the thing that had the bug is no longer in the product, named.
- Back: the bug returns with this change, and the line names the new bug that holds it.
- A refusal names each bug with its title, the files whose lines named it, and the three lines to choose from.
- A feature, a debt or any other ticket named in a removed line is listed, and needs no word, since most of those are replaced on purpose.
- The check says how many removed lines it read. A branch that shares no commit with the trunk, or does not exist, ends it with exit code 2.
- A bug whose code carries no id passes unseen, so the check rests on comments and cases that name their ticket.

## The Check

- A branch that deletes the case of a mended bug refuses, with the bug, its title, the file and the three answers.
- Each of the three answers passes, with the bug as an id and as a link.
- An answer with none of the three words refuses, and so does a bug that is back with no new bug named.
- A bug named under another heading of the Done part is no answer.
- A line that moves to another file passes, and so does the branch of the bug itself.
- A feature in a removed line is listed, and the branch passes.
- A removed line of a page names nothing, and neither does a word such as `debug-12`.
- A removed line that opens with two dashes, as a comment in SQL does, is read as a line.
- The trunk itself passes with 0 removed lines read, and a branch that does not exist ends with exit code 2.

## Related

- [Landing](landing.md)
- [A Bug's Test Reproduces With Real Input](../../standards/tests/a-bugs-test-reproduces-with-real-input.md)
