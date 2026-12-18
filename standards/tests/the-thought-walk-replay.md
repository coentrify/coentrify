# The Thought Walk: The Replay

How a thought walk on a world graph runs again in code, with no model, so every walk on a graph also yields a regression test of the part it walked. The findings of a walk are in [The Thought Walk: Findings](the-thought-walk-findings.md).

## Why

A walk costs model calls and never runs twice alike, while the path it took through a graph is fixed, so code can walk it again for free after every change to the part.

## Parts

- The Steps Again - each step to its thing, by its kind
- What Breaks - a path the part no longer holds
- What Passes - a reworded look, and a part closed

## The Steps Again

- The Walk Replay, a base script in the tools, starts at the graph's start and sends each step to the thing the walk routed it to, by the kind it took ([Walk Replay](../../tools/specs/walk-replay.md)).
- A look and a move read the thing as the graph shows it now, and a move goes there where the place leads to it.
- The values each step set are set again, so a later look shows what it showed on the walk.
- A use plays a model's rules, so only whether its thing still has a rule is compared.

## What Breaks

- A step breaks when its thing is gone or out of reach, when a use's thing has no rule left, or when a value it set is gone.
- A replay with a step broken fails, a path the walk took that the part no longer holds.

## What Passes

- A look that reads otherwise is listed with what it was and what it is, and passes, since a design may reword a thing.
- A use the walk found without a rule, and that has one now, is a part closed.

## Related

- [The Thought Walk: Findings](the-thought-walk-findings.md)
- [World Graph](../../tools/specs/world-graph.md)
