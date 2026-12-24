# Landing Parts Of A Story

A finished part of a story lands on main before the rest of its story whenever main stays whole with it, in any kind of product. A project that wants every story to land complete picks Whole Stories.

## Why

Work on main is there for anyone to go on from. Work on a branch falls behind, and only its builder knows it.

## Flavors

- Parts - a finished part lands as soon as that helps. The default.
- Whole Stories - a story lands only once all of it is done, for a live product under a strict release policy.

A project names its flavor in the decisions of its architecture doc, beside its [Branching](branching.md) flavor.

## When A Part Lands

- At a soft freeze, every finished part that can land does ([The Conductor](../tickets-workflow/the-conductor.md#the-words-to-stop)).
- On other days, a part lands early where others gain by it, such as a component another story waits on. Otherwise the story lands at its end, in one landing.
- In a run of one kind, each item lands as it is done ([A Run Of One Kind](../tickets-workflow/a-run-of-one-kind.md)).
- A part is one or more finished tickets, each with its Done part, and passes the same checks as any landing.

## What Can Land

- What nobody can reach yet and harms nothing, even in a live product: an API endpoint no page calls, secured like every other, a component no screen shows, or a character no scene holds.
- What works by itself, though more of its story follows.
- What a flag or a missing link keeps closed until the rest is there.

## What Waits

- What breaks something without the rest.
- What opens a half-built area to the user, with nothing keeping it closed.
- What is unused and still a risk, such as an endpoint without its access check or a data change that cannot be undone.

## The Rest Of The Story

- The story stays open with its tickets still to build, and a fresh builder takes them from main ([The Builder](../tickets-workflow/the-builder.md)).
- A part that waits stays on its branch, with its reason and the branch noted in its ticket, and the report names it.
- The story's acceptance waits for its last landing ([Work Workflow: Acceptance](../tickets-workflow/work-workflow-acceptance.md)).

## Related

- [Branching](branching.md)
- [Parallel Agents](../tooling/parallel-agents.md)
- [Main Stays Green, Work Stays Clean](../commits/main-stays-green-work-stays-clean.md)
