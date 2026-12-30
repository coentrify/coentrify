# Lesson

The base script that writes a lesson in one form and records its verdict, and its spec ([Work Ends With A Look Back: The Lesson](../../standards/behavior/work-ends-with-a-look-back-the-lesson.md)).

## The Base Script

- `tools/scripts/lesson.mjs` in the installed package is the script, run from the root of the project. An update brings every change to the script.
- `node node_modules/coentrify/src/tools/scripts/lesson.mjs write <page> --kind <kind> --by <name> --score <0-100> --happened <text> --cause <text> --question <question or "none: reason"> --better <text> --change <page, ticket or "none: reason"> [--beyond <the rule without the project's names, or "no: reason">]` writes a lesson. With `--correct` its writer writes an open lesson again, every part in full.
- `node node_modules/coentrify/src/tools/scripts/lesson.mjs judge <page> --kind <kind> --by <name> --verdict <"kept: page, ticket or commit" or "dropped: reason"> [--filed <issue, draft, "waits: reason" or "no: reason">]` records its verdict.
- `lesson.mjs file <page> --kind <kind> --by <name> --filed <issue, draft or "no: reason">` settles a kept lesson that waited to be filed, and `lesson.mjs beyond` lists those that wait.
- A project that needs a script of its own marks `lesson` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- The page is the lessons page, `records/lessons.md` in the docs, or a ticket with a Done part, whose `### Learned` is made at its end, before `### Issue For Coentrify`, when it is missing. A page of the development docs with no Done part refuses. A lessons page that does not exist is made with its title.
- A lesson is a heading with its kind, then a line per part: Written, with the moment and the name, Score, Happened, Cause, Question, Ten higher, Change and Judged, which reads `open` until the verdict.
- In a ticket the lesson stands at the end of `### Learned`, under a `####` heading, and nothing else on the page changes.
- The script refuses an empty part, a score that is no whole number from 0 to 100, and a cause, a question or a change that is only a resolve, such as "be more careful".
- A question ends in a question mark, or reads `none:` with a reason of four words or more.
- A change names a link, a path or a ticket's id, or reads `none:` with a reason of four words or more.
- A second lesson on a kind refuses while the first is open. Written after the verdict, it takes the place of the one before it, which the script prints.
- With `--correct` the new text takes the place of the writer's own open lesson on the kind, and the script prints the old one. Another name, a judged lesson and no lesson each refuse. Nothing withdraws a lesson: one that turns out wrong is dropped by its judge.
- A verdict refuses from the name that wrote the lesson, without an open lesson of the kind, and where it is neither `kept:` with a link, a path, a ticket's id or a commit, nor `dropped:` with a reason of four words or more.
- A `kept:` verdict that names files or folders refuses while none of them has changed: in the working tree, on the branch, or in a commit since a day before the lesson was written. The refusal names them and the fix: make the change, or file it as a ticket and name the ticket. A verdict that names a ticket, an issue or a commit has its change there, and passes.
- In a ticket a verdict that names a commit refuses, since a Done part holds no hash.
- Where `coentrify.json` says `contributor: true`, a lesson without `--beyond` refuses. Beyond is a sentence, or `no:` with a reason, of four words or more, and stands as a line above Judged. Another project may leave it out ([Beyond The Project](../../standards/behavior/work-ends-with-a-look-back-beyond-the-project.md)).
- A `kept:` verdict on a lesson that holds beyond the project refuses without `--filed`, which names an issue, a page or a ticket with the draft, or reads `waits:` or `no:` with a reason of four words or more. A Filed line then follows Judged.
- A `waits:` whose reason names a batch, a day, a week, a month, a date, "soon" or "later" refuses, under `judge` and `file` alike. A lesson waits for something that can be seen to have happened, such as a second case.
- A verdict that leaves a lesson waiting says how many others on its kind wait too, since the second case may be there.
- Where `filing` in `coentrify.json` is `automatic`, a `waits:` whose reason names the director refuses, under `judge` and `file` alike, since the setting is the director's standing yes. The list of `beyond` marks each lesson that already waits that way, or for a batch or a day.
- A lesson that waits is never replaced by the next one of its kind.
- `beyond` counts the lessons kept, filed and waiting over the lessons page and every ticket, archived ones included, and lists the waiting ones by kind with their page and their rule.
- The script judges and corrects a lesson on an archived ticket as on an open one.
- A refusal changes nothing.

## The Check

- A lesson is written in the form, on a new page and under the ones that stand.
- A lesson in a ticket lands under `### Learned`, with the rest of the ticket as it was. A Done part without the heading gets it, and a ticket with no Done part refuses.
- A kept verdict on an unchanged page refuses and changes nothing. One on a page changed in the working tree or in a commit since, one that names a ticket or an issue, and a dropped one pass.
- An empty part, a score of 101, a resolve and a change with no place each refuse, and no page is made.
- A part that asks nothing refuses as the question.
- `none:` passes as the question or the change with a reason, and refuses without one.
- The writer's own verdict refuses, and another name's is recorded.
- A verdict with no place, no reason or no open lesson refuses.
- A verdict that names a commit refuses in a ticket and passes on the lessons page.
- A second lesson on an open kind refuses, and one on a judged kind replaces it and prints it.
- `--correct` replaces the writer's open lesson and prints the old one, and refuses for another name, a judged lesson and a page without one.
- A contributor's lesson without `--beyond` refuses, and so do `no:` without a reason and a single word. Another project's passes, with no Beyond line.
- A kept lesson that holds beyond the project refuses without `--filed` and changes nothing, and passes with an issue. A dropped one and one whose Beyond reads `no:` need none.
- Two lessons on doors that wait, one on the lessons page and one in a ticket, are listed under one kind as `2 kept, 0 filed, 2 wait`, and as `1 filed, 1 waits` once one is filed. Filing a lesson twice refuses.
- With `filing` on `automatic`, `waits: the director's yes on a public issue` refuses and `waits: it happened once so far` passes. On `review` both pass. A lesson that waited for the director before is marked in the list.
- `waits: goes with the next batch`, and one that names the end of the day, next week, a date or "later", refuse and change nothing. `waits: a second case, seen on one door` passes.
- A second lesson on doors that waits names the first at its verdict, and the list marks one that waits for a batch.
- The next lesson of a kind leaves the waiting one where it stands.
