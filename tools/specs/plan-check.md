# Plan Check

The base script that holds the plan where every session reads it, in a shape a script can read, and its spec ([The Plan Page](../../standards/behavior/the-plan-page.md)).

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/plan-check.mjs`, run from the root of the project, reads the working tree. With `--staged` it is a step of the pre-commit hook.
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

## What It Cannot See

- Whether the page says what the director means, and whether an agent holds to a stop that names no ticket and no type.

## The Check

- A plan the entry point imports passes on tickets and on the flow, also by an `AGENTS.md` that `CLAUDE.md` imports, and by its path in an `AGENTS.md` alone.
- A `CLAUDE.md` without the import refuses, and so does one that only names the plan and one that imports it inside a code block.
- A project without an entry point refuses, and so does one without a plan.
- A plan of 50 lines passes, and one of 51 refuses with its count.
- Each missing heading refuses, and so do parts and a stop with no log entry. Two sections that each hold a dash pass.
- With a journey of finding, trying, paying and coming back, a plan with one part for paying passes and names the other three, and a plan whose parts serve all four passes with no word. A part that only holds the word `trying` serves nothing.
- On the simple workflow a plan of one sentence passes with its import, and refuses without it.
- An import written and not staged refuses with `--staged`, and a commit of another page passes at once.
