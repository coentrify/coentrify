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

## The Fuzz Pass

- A fuzz pass of its own runs the variants on a seeded sample of steps: the input sent early, before the previous move settles, sent late, after a long wait, and sent twice.
- A fourth variant holds one frame of half a second right after the input, since a hitch can lose a click or eat a short notice whole.
- The fuzz pass runs on the scheduled full run on main, never in every check, so a landing's suites keep their time budget ([Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)).
- The sample turns with the seed from run to run, so the steps are covered over time.
- A failure names the step, the variant and the seed, and becomes a case of its own in the regular suite once found ([A Bug's Test Reproduces With Real Input](a-bugs-test-reproduces-with-real-input.md)).

## Halfway Through An Input

A mode can take over the input while the user holds something, such as a file being dragged or a jug being poured. Each input tested by itself never shows what a second one does in the middle of it.

- A mode that takes over the input is tested with each input of the modes around it pressed halfway, such as another item picked or a menu opened.
- Nothing the user holds is lost: the action goes on, finishes or puts everything back, as its spec says.
- The inputs around a mode are read from the product's own list of inputs, where it has one, so a new input joins the cases by itself.
- The cases run at the lowest level that holds the state of the input, so all of them stay cheap.
- A planted fault that drops what is held turns the cases red.

## The Check

- A lint refuses a scripted input sent outside the driver, and names this standard and the driver.

## Related

- [Realistic Test Data Variance](realistic-test-data-variance.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
