# Content Template

A game keeps its decided content, the details that hang on its skeleton, in `docs/content/`, a folder per kind, such as `characters/` and `questlines/`. Each kind has an overview, and each entry a file of its own.

## Why

The lore stays the full story, readable in one go, and fifty side characters still have one place where they are found and checked before the next one is made.

## The Kinds

- The kinds are the game's own, such as characters, questlines, places and references. Something new that will come more than once is a kind of its own, and its fields are asked before its first entry is made ([Asset List Template](asset-list-template.md)). How many entries a place needs, and the role of each, comes before the first is drawn ([A Set Is Settled As Roles First](../behavior/a-set-is-settled-as-roles-first.md)). A few entries prove the fields before the rest are written ([A Few Before Many](../behavior/a-few-before-many.md)).
- The main questline is skeleton, and stays in the lore. Side questlines and side characters are content ([Game Phases: Design](game-phases-design.md#lore)).
- A key person is skeleton too, and stays in the lore's story as a line and a link. The key person also has an entry of its kind, so every person stands in one list.
- An entry of a key person answers the fields of its kind, and a field the lore does not answer reads open.
- Brands are a kind as soon as the world has a maker's name on anything. A brand's fields: its origin story, what it makes, its emblem, its lettering, and who in the world owns or uses it. A brand's emblem is drawn once, as the brand's, and every asset that wears it takes that drawing.

## The Overview

- A kind's `overview.md` opens with `## Fields`: the fields every entry answers, such as role, home, trait, want and voice for a character, or giver, goal, steps and reward for a questline.
- `## Entries` follows, a line per entry: its link and one line of description. The key people stand apart from the others, in a group of their own.

## An Entry

- An entry is a file of its own, named after it, such as `characters/old-bram.md`.
- An entry opens with its fields, a line each, then what it is in a few lines.
- `- Hangs on:` names where its entry hangs on the skeleton: which part of the main questline, which place, which key person.
- `- Also called:` lists the entry's aliases ([Aliases](#aliases)).
- `- Not:` lists the phrases that hold one of the entry's names and mean something else, such as Bram Street.
- `- Linked: once per page` marks a key person named on most pages, such as the player's own character ([Names Are Linked](#names-are-linked)).

## Aliases

- An entry goes by every name the world gives it: a nickname, a title, a disguise, or a name it takes later in the story.
- Every alias stands on the entry's `- Also called:` line, so each name resolves to the one entry. Old Bram, who turns out to be the spy Bram the Man, holds `- Also called: Bram, the ferryman and Bram the Man (his name as the spy)`.
- An alias may carry a note in brackets, such as when or by whom it is used. The note is no part of the name.
- An alias is read without its leading the, and its case says what kind of name it is.
- An alias written in lower case is a description, read in any case, so the ferryman, the Ferryman and Ferryman all name Old Bram.
- An alias with a capital is a proper name or a title, such as Bram the Man or the Director, read in its own case, so the Director names the entry and the director stays a common noun. A title is read in its own case too.
- A phrase that holds an alias and means something else stands on the Not line, read in any case as well.
- A name stands on one entry alone.

## Names Are Linked

- A name an entry holds links to the entry at its first mention in each section of every knowledge page, so a reader reaches the entry from any page that names it.
- A section opens at each `##` heading, and the page's opening is a section of its own.
- An entry marked `- Linked: once per page` links at its first mention on each page alone, so every page that names the main character leads to the entry once, and its sections stay clean.
- An entry's names are its title and its aliases, each read whole ([Aliases](#aliases)).
- A link whose target reads one of the entry's names counts as the first mention, such as `[Old Bram](#old-bram)` in a page's contents, or a link to a model's page titled Old Bram, an alias in the link's text included.
- A heading, code, the text of a link to another page and an entry's names on its own page stay plain.
- The Names Check, a base script in the tools, refuses a first mention without a link, a name linked to another page, a name two entries hold and an entry its overview leaves out. The check's `--fix` writes the missing links.

## How To Apply

- Content is processed into its entries as soon as the skeleton it hangs on is decided: an entry the lore names, or a kind the first assets need ([Processing The Ideas](../tickets-workflow/processing-the-ideas.md)).
- Content about a part the skeleton has not decided yet waits in the dump.
- Content is processed per topic under a Lore ticket of its own, such as one for the key people's details. What stands now lands under Veto, as the content rule has it, and a conflict with a decided doc goes to the director.
- An asset's ticket makes the entries of a kind its asset needs.
- An entry changes freely under the content rule, the agent's recommendation under Veto ([Game Work Workflow](game-work-workflow.md#content)), while the skeleton stays stable.
- An entry never changes the skeleton. A detail that would change the skeleton goes to the director as a change to the lore.
- An entry whose details still wait in the dump keeps its line on its category page, with details waiting and the dump entries ([Processing The Ideas](../tickets-workflow/processing-the-ideas.md#the-ideas-folder)).

## Related

- [Game Phases: Design](game-phases-design.md)
- [Processing The Ideas](../tickets-workflow/processing-the-ideas.md)
- [Docs Folder Structure](../docs/docs-folder-structure.md)
- [Asset List Template](asset-list-template.md)
