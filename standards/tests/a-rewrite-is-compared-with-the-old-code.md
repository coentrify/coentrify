# A Rewrite Is Compared With The Old Code

Code that is written again and has to do the same, such as a system moved into a module of its own, runs beside the old code over the same steps before the old code goes. The steps are taken from the callers of the old code.

## Why

A comparison sees only the states its steps reach. Hundreds of thousands of random steps can all pass while the new code has merged two states the old one kept apart, because no step ever stopped halfway. Random amounts up to 10,000 hardly ever land on the 10 at which a discount starts, so a new code that starts it at 11 passes too.

## What Is Held Exactly

- Before the comparison is written, each result is sorted by whether its user can tell a difference.
- A result the user acts on or notices, such as a price, a count or an hour, is held exactly.
- A result that one of many would do for, such as a route or a layout, is held by what makes it good: a route arrives, breaks no limit and costs no more than the old one by a margin named beforehand.
- Code whose only purpose is to copy a library's rounding or its order of ties shows that a result was sorted wrongly.
- The reviewer asks of each criterion that says "the same as today": who would notice a difference?

## The Steps

- Before the first run, each public function of the old code that changes its state is listed as a step of its own.
- The callers are then read, found by a search, for the order they call those functions in: a move begun, carried on, given up and finished are four steps, never one.
- A step takes the values the callers pass, the empty one and the one that comes too early or twice included.
- Where a rule turns on a number, such as a time, a count or an amount, each edge is a step of its own, with one just before it and one just past it (boundary value analysis). The numbers are read from the old code and the new, since a wrong one stands in the new code alone.
- A step left out of the comparison is named with its reason.

## The Run

- Both versions take the same steps, drawn from a seed, so a difference can be played again.
- What a caller can read is compared after every step, each result as it was sorted, since two mistakes can cancel each other out by the end.
- The run prints how often it took each step, and a listed step it never took fails the run.
- A fault planted in the new code, such as half a move it ignores, turns the comparison red before a green one is believed ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).
- Where a rule turns on a number, one planted fault moves its edge by the smallest step there is, such as 60 minutes to 59.
- A difference that is meant is a change of its own, asked for and landed apart from the rewrite.

## After

- The old code goes once the comparison is green, and the comparison goes with it. What it found is kept as a case with a fixed expectation.

## Related

- [A Rule For Every Input](a-rule-for-every-input.md)
- [A Rework For Structure Names Its Number](../architecture/a-rework-for-structure-names-its-number.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [A Scripted Player Acts At A Person's Pace](a-scripted-player-acts-at-a-persons-pace.md)
- [UI Refactor: Preserve, Don't Redesign](../ui/ui-refactor-preserve-dont-redesign.md)
