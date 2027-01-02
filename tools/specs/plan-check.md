# Plan Check

The base script that holds the plan where every session reads it, in a shape a script can read, and its spec ([The Plan Page](../../standards/behavior/the-plan-page.md)).

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/plan-check.mjs`, run from the root of the project, reads the working tree. With `--staged` it is a step of the pre-commit hook. With `--not-built` and any pages or folders it prints a list and checks nothing else.
- A project whose entry point is another file marks `plan-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Reads

- The plan is `plan.md` in the development docs. The entry points are `CLAUDE.md` and `AGENTS.md` in the root.
- With `--staged` it reads what is staged, and ends at once where the commit touches none of the three.

## What It Refuses

- A `CLAUDE.md` that does not import the plan on a line of its own, `@docs/development/plan.md`, by itself or by an `AGENTS.md` it imports. An import in a code block loads nothing and counts for nothing.
- An `AGENTS.md` alone that names the plan nowhere, since its app may import no file.
- A project with no plan, or with no entry point.
- On the tickets workflow and the flow, a plan past 50 lines, one without What Goes Now or What Does Not Start, parts whose section names no log entry, and a stop that names none.
- On the simple workflow the import alone is asked for, since the plan there has a shape of its own.

## What It Names

- Where a line under What Goes Now opens with `The user's journey:`, the check names each stage of it that no part serves, and refuses nothing. A part serves the stages behind its own name, as in `Paying works, for paying: STORY-12`.
- A part for the whole journey and the rest of the line serve no stage alone. A plan that names no journey gets no word.

## What Is Not Built Yet

- `--not-built docs/features/checkout` reads the knowledge pages there for lines that say `Not Yet Implemented`, whatever their case. With no path it reads every knowledge page. A mark in a code block or a code span is an example, and counts for nothing.
- Each ticket, story or epic such a line names, and no line of the plan does, is printed once: its id, its priority, its title and the pages that mark it, `now` and `high` first. A ticket with no priority ranks as medium. A span in the plan, such as `[FEAT-1](/tickets/FEAT-1) to [FEAT-9](/tickets/FEAT-9)`, names every id from its first end to its last.
- A ticket that is done is printed after them, since its mark can go, and a mark that names no ticket last, with its line.
- The first line says how many pages hold a mark, and how many tickets follow. Where nothing is marked, the line says how many pages were read.
- The list refuses nothing. A path with no knowledge page under it refuses, since it is most likely misspelled.

## What It Cannot See

- Whether the page says what the director means, and whether an agent holds to a stop that names no ticket and no type.
- Whether a ticket on the list belongs in the plan.

## The Check

- A plan the entry point imports passes on tickets and on the flow, also by an `AGENTS.md` that `CLAUDE.md` imports, and by its path in an `AGENTS.md` alone.
- A `CLAUDE.md` without the import refuses, and so does one that only names the plan and one that imports it inside a code block.
- A project without an entry point refuses, and so does one without a plan.
- A plan of 50 lines passes, and one of 51 refuses with its count.
- Each missing heading refuses, and so do parts and a stop with no log entry. Two sections that each hold a dash pass.
- With a journey of finding, trying, paying and coming back, a plan with one part for paying passes and names the other three, and a plan whose parts serve all four passes with no word. A part that only holds the word `trying` serves nothing.
- With a plan that names FEAT-1, `--not-built` prints FEAT-3 of high priority, EPIC-7 and FEAT-2 of low priority in this order, FEAT-2 once with both its pages, then FEAT-4 as done and a mark with no ticket by its line, and leaves out FEAT-1, a mark in a code block and one in the development docs.
- With a plan that names `[FEAT-1](/tickets/FEAT-1) to [FEAT-9](/tickets/FEAT-9)`, a page that marks FEAT-5 as not built yet lists nothing. Two prefixes, or an end below its start, name only their two ends.
- `--not-built` with one page or one folder prints only what stands there, refuses a path that holds no knowledge page, and says so where nothing is marked.
- On the simple workflow a plan of one sentence passes with its import, and refuses without it.
- An import written and not staged refuses with `--staged`, and a commit of another page passes at once.
