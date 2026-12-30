# A Rewrite Is Compared With The Old Code

Code that is written again and has to do the same, such as a system moved into a module of its own, runs beside the old code over the same steps before the old code goes. The steps are taken from the callers of the old code.

## Why

A comparison sees only the states its steps reach. Hundreds of thousands of random steps can all pass while the new code has merged two states the old one kept apart, because no step ever stopped halfway.

## The Steps

- Before the first run, each public function of the old code that changes its state is listed as a step of its own.
- The callers are then read, found by a search, for the order they call those functions in: a move begun, carried on, given up and finished are four steps, never one.
- A step takes the values the callers pass, the empty one and the one that comes too early or twice included.
- A step left out of the comparison is named with its reason.

## The Run

- Both versions take the same steps, drawn from a seed, so a difference can be played again.
- What a caller can read is compared after every step, since two mistakes can cancel each other out by the end.
- The run prints how often it took each step, and a listed step it never took fails the run.
- A fault planted in the new code, such as half a move it ignores, turns the comparison red before a green one is believed ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).
- A difference that is meant is a change of its own, asked for and landed apart from the rewrite.

## After

- The old code goes once the comparison is green, and the comparison goes with it. What it found is kept as a case with a fixed expectation.

## Related

- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [A Scripted Player Acts At A Person's Pace](a-scripted-player-acts-at-a-persons-pace.md)
- [UI Refactor: Preserve, Don't Redesign](../ui/ui-refactor-preserve-dont-redesign.md)
