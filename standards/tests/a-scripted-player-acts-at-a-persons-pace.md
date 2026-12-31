# A Scripted Player Acts At A Person's Pace

Relevant for: a product checked by scripted end-to-end play.

A scripted player sends its input through one driver, which waits a seeded, person-like delay before each input, and a fuzz pass of its own tries the input early, late and twice.

## Why

A scripted player acts frame-perfect: no wait, every input in order, never twice. A check then passes the paths no person takes and misses the ones people do, such as a use pressed a moment after a move ends, while a child node is still missing.

## The Driver

- Every scripted player sends its input through one driver.
- The driver waits a seeded delay before each input, a few hundred milliseconds by default, drawn from a spread that looks like a person's own ([Reaction Time](../psychology/reaction-time.md)).
- The delay runs in the product's own time, such as game time on a fixed step, never the real clock, so a suite stays as fast as before ([Godot Suites On A Fixed Step](../godot/godot-suites-on-a-fixed-step.md)).
- The seed is fixed per run and printed with a failure, so a run replays the same and the check stays deterministic ([Deterministic Simulation](../gamedev/deterministic-simulation.md)).

## The Slowest Pace

- A new or changed case is run with every delay at the slowest end of the spread before it is committed. A case that rests on a quick press fails there, and otherwise only on the day a slow delay is drawn.
- That run is the builder's one run of the case, never a repeat ([Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)).
- A suite that moves onto the driver plays whole at the slowest pace once before the move lands.
- A variable sets the pace, so nobody edits the driver for the run.

## The Fuzz Pass

- A fuzz pass of its own runs the variants on a seeded sample of steps: the input sent early, before the previous move settles, sent late, after a long wait, and sent twice, the second press once short and once held down.
- A fourth variant holds one frame of half a second right after the input, since a hitch can lose a click or eat a short notice whole.
- The fuzz pass runs on the scheduled full run on main, never in every check, so a landing's suites keep their time budget. Without a full run it plays while its input is built or changed ([Test Design: How Much Is Tested](test-design-how-much-is-tested.md#own)).
- Every variant of a check names its run where it is added, a landing's or the full run's. One at another pace is always the full run's.
- The sample turns with the seed from run to run, so the steps are covered over time.
- A failure names the step, the variant and the seed, and becomes a case of its own in the regular suite once found ([A Bug's Test Reproduces With Real Input](a-bugs-test-reproduces-with-real-input.md)).

## The Check

- A lint refuses a scripted input sent outside the driver, and names this standard and the driver.
- A test fails on a variant that names no run, and on one at another pace that a landing picks. The test knows a variant by what makes it one, such as its flag, never by a list of names.

## Related

- [A Scripted Player Acts At A Person's Pace: Halfway Through An Input](a-scripted-player-acts-at-a-persons-pace-halfway-through-an-input.md)
- [Realistic Test Data Variance](realistic-test-data-variance.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
