# Lesson

The base script that writes a lesson in one form and records its verdict, and its spec ([Work Ends With A Look Back: The Lesson](../../standards/behavior/work-ends-with-a-look-back-the-lesson.md)).

## The Base Script

- `tools/scripts/lesson.mjs` in the installed package is the script, run from the root of the project. An update brings every change to the script.
- `node node_modules/coentrify/src/tools/scripts/lesson.mjs write <page> --kind <kind> --by <name> --score <0-100> --happened <text> --cause <text> --question <question or "none: reason"> --better <text> --change <page, ticket or "none: reason"> [--beyond <the rule without the project's names, or "no: reason">]` writes a lesson. With `--correct` its writer writes an open lesson again, every part in full.
- `node node_modules/coentrify/src/tools/scripts/lesson.mjs judge <page> --kind <kind> --by <name> --verdict <"kept: page, ticket or commit" or "dropped: reason"> [--filed <issue, draft or "no: reason">]` records its verdict.
- `lesson.mjs file <page> --kind <kind> --by <name> --filed <issue, draft or "no: reason">` takes a lesson for other projects off the list of what is still to be filed, `lesson.mjs beyond` prints that list, and `lesson.mjs rotate [page]` moves settled lessons from earlier months into monthly archive files.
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
- In such a project a lesson that holds beyond it gets a Filed line under Judged, which reads `open`, and the script prints that the lesson is filed now, with the command that names its issue.
- The filing and the verdict stand apart: `file` works before and after `judge`, and `judge` takes `--filed` without asking for it.
- A `waits:` refuses with any reason, under `judge` and `file` alike, since nobody asks again and no project sees the case of another.
- Filed names an issue by its link or its number, or reads `no:` with a reason of four words or more. With `filing` on `review` a page or a ticket with the draft passes too.
- `beyond` counts the lessons for other projects over the lessons page and every ticket, archived ones included, those filed and those still to file. The last ones are listed by kind with their page and their rule.
- Still to file is a lesson whose Filed line reads `open`, reads `waits:` from an older version, or is missing. A lesson its judge dropped is off the list.
- The Filed line stands in its lesson: under the verdict, or after the last line of a lesson written by hand with no verdict.
- A lesson still to be filed is never replaced by the next one of its kind, and a correction keeps the issue its lesson was filed as.
- The script judges and corrects a lesson on an archived ticket as on an open one.
- `rotate` moves every settled lesson (judged and not waiting to be filed) whose Written month is earlier than the current month out of the active lessons page into `archive/lessons-<YYYY-MM>.md` beside that page, creating or appending to each monthly file. Open lessons, unfiled lessons and lessons of the current month stay in place.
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
- A lesson that holds beyond a contributor's project reads `Filed: open`, and the script says to file it now, or to draft it under `review`. One whose Beyond reads `no:` gets neither.
- An issue is named before the verdict, and the verdict leaves it as it is.
- `waits:` refuses for a batch, for a second case and for the director's yes, on `automatic` and on `review`, and changes nothing. So do `soon`, `open` and `no:` with a single word.
- A draft and a ticket refuse on `automatic`, and pass on `review`.
- Two lessons on doors, one on the lessons page and one in a ticket, are listed under one kind as `2 for other projects, 0 filed, 2 to file`, and as `1 filed, 1 to file` once one has its issue. A dropped lesson is not listed. Filing a lesson twice refuses.
- A lesson that reads `waits:` from an older version, and one with no Filed line, are listed and take their issue.
- A page with front matter and a lesson with no verdict line keeps its first line after `file`, and the issue stands at the end of that lesson, before the next one.
- The next lesson of a kind leaves one still to be filed where it stands, and takes the place of one that is filed. A correction keeps the issue.
- `rotate` moves settled lessons from earlier months into `archive/lessons-<YYYY-MM>.md`, leaves open, unfiled and current-month lessons in place, and says nothing to rotate when none are due.
