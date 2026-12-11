# Names Check

The base script of a check that holds every name a content entry holds linked to its entry, at its first mention in each section of every knowledge page, and its spec ([Content Template](../../standards/gamedev/content-template.md#names-are-linked)).

## The Base Script

- `tools/scripts/names-check.mjs` in the installed package is the check. A project's pre-commit hook runs `node node_modules/coentrify/src/tools/scripts/names-check.mjs`, so an update brings every change to the check.
- A project that needs a check of its own marks `names-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- In the pre-commit hook, beside the hygiene checks, on every commit of a project that keeps content that stages a file it reads: a page under the docs, or `coentrify.json`. Any other commit ends the check at once.
- The check reads every knowledge page whole, as the commit holds it, so the commit that brings an entry links its names on every page.
- A project that takes the check on runs `--fix` once, and commits the links it writes.
- With `--worktree`, the check reads every page of the working tree, untracked ones that git does not ignore included, writes nothing and never reads the index, so a builder that must not stage runs it before handing over ([Parallel Agents](../../standards/tooling/parallel-agents.md)). A pass names the count of pages it read.
- A project without a content folder passes at once.
- The check refuses with a message that names the page, the line and the link to add.

## Names

- The entries stand in `content/<kind>/` under the docs, a file each beside the kind's `overview.md`.
- An entry's names are its H1 and its aliases on its `- Also called:` line.
- An entry's `- Not:` line lists the phrases that hold a name and mean something else, such as Bram Street.
- Each line is split on commas and "and", and a note in brackets is set aside, such as `Bram the Man (his name as the spy)`.
- A title is read in its own case and whole, and a title that opens with The is read with "the" as well, so "the Ferryman" mentions The Ferryman and "a wren" mentions no Wren.
- An alias is read whole, without its leading "the". An alias written in lower case is read in any case, so "the FERRYMAN" and "Ferryman" mention an entry whose alias is the ferryman. An alias with a capital, a proper name or a title, is read in its own case, "The" or "the" before it included, so "the Director" mentions its entry and "the director" mentions nothing.
- A Not phrase is read in any case.
- The longest name is read first, so a place named Wren Lane is no mention of a character named Wren.
- A name two entries hold, read in any case and without its leading "the", refuses, naming both pages, and is read as no name until one entry keeps it.

## Mentions

- A section opens at each `##` heading, and the page's opening is a section of its own.
- In each section, the first mention of an entry is a link to the entry, with any text, an anchor included.
- An entry whose `- Linked: once per page` line marks a key person named on most pages is linked at its first mention on each page alone, and its later mentions pass in every section. A Linked line with another value refuses, naming the one value it takes.
- A link at a later mention leaves the first unlinked, and the check refuses it.
- A link whose target reads one of an entry's names counts as the first mention of the entry, the target being the heading its anchor names, on its own page or another, or else its page's title.
- A link whose whole text is a name and whose target reads no name of its entry refuses.
- A heading, code, a code span that a line break splits inside a paragraph included, a front matter, an image's text, the text of a link to another page, a bare address, an HTML tag, a Not phrase and an entry's names on its own page pass.

## The Overview

- The check refuses an entry that its kind's overview does not link.
- The check refuses a kind with no overview.

## The Fix

- `--fix` links each first mention in the working tree, the page's own words as the link's text and the entry's address from the wiki's root, such as `/content/characters/old-bram`.
- The fix prints how many mentions it linked, on how many pages, and the agent reads the diff and stages the pages it changed.
- A link to another page, a name two entries hold and an overview stay with the agent, and the fix still refuses on them.
- Any other argument refuses, changing nothing.

## The Check

- A commit of code alone passes, whatever the pages hold.
- With an entry Old Bram, also called Bram and the Ferryman, a feature page whose opening says "The ferry waits for Bram" refuses, naming the page, the line and the link to add. A section Crossing whose first "Bram" stands before a link to Old Bram refuses as well.
- A linked first mention, a later mention in its section and "the Ferryman" linked with an anchor pass. An unlinked "the Ferryman" refuses.
- "Bram Street" on Old Bram's Not line, a heading, code, a front matter, a bare address, a link to a guide whose text holds Bram and a page of the development docs pass.
- Old Bram's own page names Bram freely, and refuses an unlinked Wren.
- `[Bram](/features/guide)` refuses, naming the address and the entry.
- `- [Old Bram](#old-bram)` above `## Old Bram`, `[Bram](models/old-bram.md)` to a page titled Old Bram and `[the Ferryman](/world/people#old-bram)` pass, and a later Bram in the section passes as mentioned. `[Old Bram](/features/guide)`, a page titled Guide, and `[Old Bram](#crossing)`, a heading named Crossing, refuse.
- With a place named Wren Lane, a linked Wren Lane passes as no mention of Wren.
- A place named Bram beside Old Bram refuses, naming both pages.
- An entry the characters' overview leaves out refuses, and so does a kind of places with no overview.
- `--fix` links Bram, the Ferryman and Wren at their first mentions in the working tree. The check refuses until the fix is staged, and passes after.
- A project without content passes, and `--fx` refuses with the usage.
- Bram and Wren inside a code span split over two lines pass.
- With Old Bram also called `Bram, the ferryman and Bram the Man (his name as the spy, from the second act)`, "the FERRYMAN", "Bram the Man" and "a ferryman" each refuse unlinked in their sections, and the note's words mention nothing. "A wren sings on bram street" passes.
- An inn titled The Ferryman beside Old Bram's alias the ferryman refuses, naming both pages.
- With Mara also called `the Director`, "The director approves the plan" and a link `[director](/features/guide)` pass, and "The Director waits" refuses unlinked.
- With The Wanderer, also called the traveler and linked once per page, "The traveler meets Bram" in a page's opening refuses for both, and "The Wanderer rests, and Bram sings" in a later section refuses for Bram alone. `--fix` links the traveler once and Bram in each section.
- `- Linked: never` refuses, and an overview that leaves The Wanderer out still refuses.
- With `--worktree` and nothing staged, an untracked page that names Bram unlinked refuses, and the index stays empty.
- With `--worktree`, a pass names the count of pages it read, untracked ones included.
