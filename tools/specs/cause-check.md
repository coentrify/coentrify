# Cause Check

The base script that refuses a cause in an open bug with no word on how the cause is known, and its spec ([A Bug Is A Signal](../../standards/tickets-workflow/a-bug-is-a-signal.md#the-cause)).

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/cause-check.mjs` runs as a step of the pre-commit hook. An update brings every change to the script.
- `cause-check.mjs <page>...` reads whole pages by hand, such as the bugs filed before the check, and says how many bugs and causes it read.
- A project that needs a check of its own marks `cause-check` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Reads

- At a commit, the check reads the lines the commit adds under `## Current Situation` of a bug, a page whose `id` opens with `BUG-`. Older lines, the archive and the records are left out.
- A cause is a list item or a paragraph that says "because", "due to", "caused by" or "since".
- "Since" that tells a time is no cause, such as "since 0.12.7", "since the last release", "since FEAT-12 landed" or "empty since" at the end of a sentence.
- Words in quotes, in code and in a link's address are left out, since a quote holds what somebody said or what the product shows.

## What It Does

- A cause needs `(checked)` or `(argued)` in its own item, and the brackets may say more: `(checked: the log of the run shows both)`.
- A cause marked `(seen)` or with any other word refuses, since what is seen is the symptom.
- A refusal names the page, the line, the word that gives the cause, and the fix: find the cause by a run, or mark the line argued.
- A wrong word passes. The check has the filer answer how the cause is known, and code can ask no more.

## The Check

- Each of the four words refuses with its line, and passes with either mark.
- A mark with more in its brackets passes, and one on the item above or below does not count.
- A cause marked seen refuses and says that what is seen is the symptom.
- "Since" with a time passes, and "since the update button is hidden" refuses.
- A cause in quotes, in code, under another heading, in a feature or in the archive passes.
- A cause that stood before the commit passes, and the same page read by hand refuses.
- An item that runs over two lines is read as one, and a paragraph is named by its own line.
- A page read by hand prints the bugs and the causes it read. A missing page, or pages with no bug among them, end the check with exit code 2.

## Related

- [Mended Bugs Check](mended-bugs-check.md)
- [Find The Cause Before Tuning](../../standards/behavior/find-the-cause-before-tuning.md)
