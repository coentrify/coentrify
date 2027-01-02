# Writing Check

The base script of a check that holds the shape of what an agent writes in the docs, on the lines a commit adds, and its spec ([Prose Style](../../standards/behavior/prose-style.md#references)).

## The Base Script

- `tools/scripts/writing-check.mjs` in the installed package is the check. A project's pre-commit hook runs `node node_modules/coentrify/src/tools/scripts/writing-check.mjs`, so an update brings every change to the check.
- A project that needs a check of its own marks `writing-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- In the pre-commit hook, beside the hygiene checks, on every commit that stages a page under the docs. Any other commit ends the check at once.
- The check reads only the lines a commit adds, so an older page passes until a line of it is touched. A check of the whole tree would fail at once in a project with older pages.
- The records and the archive stay out, since nobody edits them apart from a link repointed in the archive, which keeps its text, and a draft for coentrify that its filed issue's link replaces.
- On any page, an added line whose only change is a link's address passes, since its words stand as they were: the check reads it as a line its hunk removes once each link's address is set aside.
- The lines of a draft for coentrify, under `### Issue For Coentrify`, pass once its state reads Filed.
- The check refuses with a message that names the page, the line and the text.
- With `--worktree`, the check reads the lines the working tree adds against the last commit, under the paths given or the whole docs folder, an untracked page whole, and never reads or touches the index. A builder that must not stage runs it before handing over, and a pass names the count of changed pages it read ([Parallel Agents](../../standards/tooling/parallel-agents.md)).

## Pointing Words

- The check refuses a link's text or an image's caption that opens with a pronoun or a pointing word: its, his, her, their, this, that, these, those, it, here, there, above or below.
- A link in code passes, in a code span that a line break splits inside a paragraph included, as markdown reads it.
- A pronoun inside a sentence is a judgment, and stays with the rule.

## Pronoun Openers

- The check refuses an added line on which a list item, a caption or a sentence opens with it, its, they, their, them, he, she, his or her, outside code ([Prose Style](../../standards/behavior/prose-style.md#references)).
- This, that, these and those stay a judgment, since "this repository" can name its own subject.
- A pronoun inside a sentence passes.

## Repeated Labels

- The check refuses a list in which three or more items at one indent open with the same label: one to four words and a colon, outside code and links ([Docs Are Hierarchical, Explicit And Short](../../standards/docs/docs-are-hierarchical-explicit-and-short.md#writing)).
- A blank line, a heading or a line of text ends a list, and a deeper item opens a list of its own.
- The check reads only the lists a commit adds a line to. Two items with the same label pass.

## Long List Items

- The check refuses an added list item (`-`, `*`, or `1.`) whose prose length, after stripping markdown link addresses, exceeds 400 characters, pointing to [Docs Are Hierarchical, Explicit And Short](../../standards/docs/docs-are-hierarchical-explicit-and-short.md#writing). Records, archive and adopted standards stay out.

## Totals

- The check warns about a number on an added line that is also the count of a table's rows on the same page, or of its rows that share a cell, on any page of the docs ([A Page Holds No Total Of Its Own Rows](../../standards/docs/a-page-holds-no-total-of-its-own-rows.md)).
- A warning refuses nothing, since a number can match by chance. The line names the page, the number and what it counts.
- A number below 10, one in code, one with a unit written onto it, and one in a date, a version or an address are left out.

## Size

- The check warns, and refuses nothing, on a changed active page past 400 lines or 30 KB, naming its line count and size in KB and pointing to [Docs Are Hierarchical, Explicit And Short](../../standards/docs/docs-are-hierarchical-explicit-and-short.md). Records, archive and adopted standards stay out.

## The Work On A Knowledge Page

- On a knowledge page, the check refuses an added line that names demo, prototype or greybox in any form, outside code and link addresses ([Docs State Knowledge](../../standards/docs/docs-state-knowledge.md#the-product-alone)).
- The development docs, the records, the workspace docs, the ideas, the wiki's front page and the standards, wherever `coentrify.json` keeps them, are no knowledge pages.
- The check also refuses an added line on a knowledge page that names one of the project's phases, by the H1 of each page under `development/phases` in the docs, the overview left out, and a link to a phase's page.
- A phase's name is read as a word in its own case, so "release the button" passes, and a longer name is read whole, so Pre-Alpha is never read as Alpha.
- A page's own H1 passes, and so does the text of a link to any page but a phase's, such as a Release Checklist, a link's text broken over two lines included.
- A phase's word passes in a longer capitalized name, such as the Beta Unit, unless the word beside it is a phase as well. The first word of a sentence makes no name with a phase after it, so "In Beta" refuses, and in a heading, where every word is capitalized, no such name is read.
- A phase's word passes, in a heading too, in a name that a knowledge page's title or its Also called line holds.
- The failure names the fix: state the product alone, and keep what the line says of the phase on the phase's page, no point cut. The failure also says that a name that shares the word is linked to its page.
- A build, a playtest and a ticket stay a judgment, and pass.

## An Idea Not Decided

- On a knowledge page, the check refuses an added line that says "not decided" or "undecided" in any letter case, outside code and link addresses ([Docs State Knowledge](../../standards/docs/docs-state-knowledge.md#decisions-alone)).
- Another wording of an idea not decided stays a judgment.

## Time Words

- On a knowledge page, the check refuses an added line that says "recently", "no longer", "anymore", "for now" or "as discussed", outside code and link addresses ([Prose Style](../../standards/behavior/prose-style.md#references)).
- Each of the words leans on an earlier state, which a knowledge page never holds ([Docs State Knowledge](../../standards/docs/docs-state-knowledge.md)).

## Wiring On A Knowledge Page

- On a knowledge page, the check refuses an added line that names a file path: a token with a slash and a file extension, such as `assets/palette.gpl` or `/models/bram.glb`, in code or prose ([Docs Describe Behavior, Not Wiring](../../standards/docs/docs-describe-behavior-not-wiring.md)).
- A link's address, an HTML tag such as a video's and a web address pass, so a link and an embedded capture stay.
- A name without a slash, such as `style.md` or the folder `ui`, passes.
- The check also refuses a command: a fenced block in a shell language, such as bash, sh or powershell, and a code span that holds a word and a flag, such as `blender --background`, or opens with npm, npx, node, git or `./`.
- Another command stays a judgment.
- The failure names the fix: keep what the thing does on the page, and move what a build runs and reads to a concern doc under the workspace docs, or leave it to the code.

## The Check

- A link `[its bulb](/parts/bulbs)` on an added line refuses, naming the page, the line and the text.
- A commit of code alone passes without reading a page.
- `[Bulbs](/parts/bulbs)` passes, a link in code passes, a link in a code span split over two lines passes, and an untouched older line passes.
- An added line "- Its points are grouped in four" refuses, naming the page, the line and the word. "- A config's points are grouped in four" passes, and so does an older line that opens with "It".
- On a page with a table of 30 rows, of which 12 say "goes", an added line with 30, 12 or 18 warns and passes. An added line with 31, `0.12.30`, `2026-12-30`, 30px or 30 in code says nothing, and so do an older line and a page with no table.
- A commit that adds a third `- Billing:` item to a list refuses, naming the page, the line and the label. A list with two such items passes, and so does an older list no line was added to.
- An added line "The prototype tried this in a mockup" on a feature doc refuses, naming the page, the line and the word. The same line on a page of the development docs passes, and so does the word inside code or a link's address.
- With the standards in `docs/standards`, an added line "The demo follows the prototype" on a standard passes, the same line on a feature page refuses, and an added item "- It opens with the concept" on a standard refuses.
- An added line that only changes a link's address passes, an older line that opens with "It" included.
- A filed draft's link whose text opens with "Its" passes, and the same link in a draft that waits refuses.
- With phase pages titled Alpha, Pre-Alpha and Release, an added line "the prices are settled in Alpha" on a feature page refuses, naming the phase and the fix. The same line on a development page or a standard passes, Pre-Alpha is named whole, and a link to a phase's page refuses.
- With a phase Alpha, "the Alpha Unit", "the Robot Alpha" and a heading with an Also called name such as Uncle Alpha pass. "In Alpha, the shop opens", a heading "The Shop In Alpha" and a line that names the Alpha Unit and then the phase refuse.
- A page titled Release, a link titled Release Checklist and a link's text broken over two lines pass, and so does an older line that names a phase.
- An added line "Ideas, not decided:" on a feature doc refuses, naming the page, the line and the phrase. The same line on a page of the ideas passes.
- An added line "The car no longer has a spoiler" on a design page refuses, naming the page, the line and the words. The same line in a record passes.
- An added line on a design page that names `assets/palette.gpl` refuses, naming the path and the standard, and so does `/models/bram.glb` in the prose of a content entry.
- `blender --background`, `npm run build:cars` and a bash block on a design page refuse.
- A link, an embedded image, a video tag, a web address, `style.md`, `ui` and a json block pass, and so do the same commands on a workspace page and an older line that names a path.
- With `--worktree` and nothing staged, an added line that opens with "Its" and an untracked page refuse, an older line passes, and the index stays empty.
- With `--worktree` and a page's path, a page outside the path stays unread.
- A changed active page past 400 lines or 30 KB warns with its count and size and passes, while a shorter page says nothing.
- An added list item over 400 prose characters refuses with its page, line and count, while a bullet under 400 prose characters with long link URLs passes, and records and archive pages stay exempt.
