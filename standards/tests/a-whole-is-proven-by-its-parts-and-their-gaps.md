# A Whole Is Proven By Its Parts And Their Gaps

A whole made of steps, such as a game of ten levels or an order from the cart to the door, is proven step by step, and then by the gaps between the steps. No agent plays the whole through to prove it.

## Why

A run through the whole takes hours, breaks at the first change and says little about where the fault sits. A gap between two steps shows on paper in a second.

## The Layers

1. The spec: each step says what it asks for at its start and what it leaves behind at its end.
2. The gaps: code holds what each step leaves behind against what the next one asks for.
3. The steps: what each step adds of its own is tested alone, started from exactly what its spec says it asks for ([Test Design: The Browser Suite](test-design-the-browser-suite.md)). A step made only of things that each have a case gets none ([Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md#one-thing-per-case)).
4. The whole: the director plays or uses it, and later the players or the users do.

A layer is worked on once the one before it holds.

## The Gap

- The ending is counted at its least: what somebody holds who did only what the step demands.
- A step that leaves 40 gold behind, before one that asks for 60, disproves the chain between the two. Each of the two may work perfectly.
- What is held against each other is anything a step rests on: a resource, an item, a skill the user has learned, a fact they were told, a saved state.
- What a screen shows is held against what changes it, so no value stands still for good ([A Shown Value Is Live](../ui/a-shown-value-is-live.md)).
- A gap is closed in the spec first, on the side where the fault sits: the step gives too little, or the next one asks too much.
- Where the numbers stand as data, a check compares every pair of steps at each change, in the unit tests.
- A step with several endings is held against the next with each of them.

## What Only The Whole Shows

- Whether the whole is fun, clear or too long is seen by people, and no layer proves it.
- A fault people find in the whole goes back to the layer that should have shown it.

## Related

- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)
- [Regular Layered Gap Analysis](../behavior/regular-layered-gap-analysis.md)
- [Gameplay Chain Template](../gamedev/gameplay-chain-template.md)
- [The Thought Walk](the-thought-walk.md)
