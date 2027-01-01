# The Plan Page: The User's Journey

The plan names the stages a user goes through with the product, and each part names the stage it serves, so a stage with nothing planned shows. The page itself is in [The Plan Page](the-plan-page.md).

## Why

A plan grows message by message, and every line on it can be right while all of them serve one stage. The director then has to ask how the others stand, and the builders reach a stage nobody has thought about.

## On The Page

```
The user's journey: finding, trying, paying, receiving, coming back.

1. Paying works from start to finish, for paying: [STORY-12](/stories/STORY-12)
2. A search that forgives a typo, for finding: [EPIC-4](/epics/EPIC-4)
```

- One line under What Goes Now names the stages in their order, in the words of the product: four to seven of them, from the first the user hears of the product to coming back.
- Each part names the stage it serves behind its own name. A part under all of it, such as a faster start, serves the whole journey, and counts for no stage alone.
- The agent draws the stages from what the project's docs say, and names them once for a veto.

## Read Against The Whole

- Whoever changes the page reads it once against the journey: which stage does each part serve, and which stage has none?
- A stage with no part is no fault, since a plan is an order and a stage can wait on purpose. The director hears of it in the reply that tells of the change, once per stage.

## What Its Pages Still Mark

A plan filled from what the director said misses what the docs knew all along: a step of the flow, decided and written down, that nobody has built.

- As a stage goes on the plan, its knowledge pages are read for each part marked `(Not Yet Implemented)`. The Plan Check prints the tickets behind those marks that no line of the plan names, each with its priority: `plan-check.mjs --not-built docs/features/checkout`.
- Each ticket on the list goes into the plan, or is left out on purpose.
- The ones a user would miss first are named to the director, in the words of the product.
- The same list shows a mark whose ticket is done, and the mark then goes.

## One Stage Ahead

- The stage that comes next gets a part of its own for its concepts while its look or its idea is still open, so the director's pick is in before a builder needs it ([Concepts Come Before The Design](concepts-come-before-the-design.md)).
- One stage ahead is enough. A concept for a stage further on rests on what the ones before it will teach, and the director judges one thing at a time ([One Thing At A Time](one-thing-at-a-time.md)).

## The Check

- The Plan Check, a base script in the tools, names each stage that no part serves, and refuses nothing ([Plan Check](../../tools/specs/plan-check.md#what-it-names)). With `--not-built` the check lists what the pages still mark.

## Related

- [The Plan Page: Changing It](the-plan-page-changing-it.md)
- [Walk The User's Journey](../ui/walk-the-users-journey.md)
- [A Product Is Seen Before It Is Taken Apart](a-product-is-seen-before-it-is-taken-apart.md)
- [Shift Left](shift-left.md)
