# Writing Check

A spec for a check that holds the shape of what an agent writes in the docs, on the lines a commit adds ([Prose Style](../../standards/behavior/prose-style.md#references)).

## Where It Runs

- In the pre-commit hook, beside the hygiene checks, on every commit.
- It reads only the lines a commit adds, so an older page passes until a line of it is touched. A check of the whole tree would fail at once in a project with older pages.
- The records and the archive stay out, since nobody edits them.
- It refuses with a message that names the page, the line and the text.

## Pointing Words

- It refuses a link's text or an image's caption that opens with a pronoun or a pointing word: its, his, her, their, this, that, these, those, it, here, there, above or below.
- A link in code passes.
- A pronoun inside a sentence is a judgment, and stays with the rule.

## Repeated Labels

- It refuses a list in which three or more items at one indent open with the same label: one to four words and a colon, outside code and links ([Docs Are Hierarchical, Explicit And Short](../../standards/docs/docs-are-hierarchical-explicit-and-short.md#writing)).
- A blank line, a heading or a line of text ends a list, and a deeper item opens a list of its own.
- It reads only the lists a commit adds a line to. Two items with the same label pass.

## The Check

- A link `[its bulb](/parts/bulbs)` on an added line refuses, naming the page, the line and the text.
- `[Bulbs](/parts/bulbs)` passes, a link in code passes, and an untouched older line passes.
- A commit that adds a third `- Billing:` item to a list refuses, naming the page, the line and the label. A list with two such items passes, and so does an older list no line was added to.
