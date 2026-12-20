# Godot Suites On A Fixed Step

A whole-game suite runs with `--fixed-fps`, and a check times what it plays in physics steps, never by the wall clock.

## Why

A suite at the clock's pace is mostly play watched in real time. With `--fixed-fps <n>`, Godot steps n frames per second of game time with no wait for the clock, while physics keeps its own ticks per game second, so the game plays the same and only drawing and once-a-frame code run less often. A project's suites ran in about a third of their time.

## How To Apply

- A whole-game suite runs with `--fixed-fps`, set through a setting of the quiet runner ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- The step is the coarsest whose check lines match a run at the clock's pace, 20 frames a second by default.
- A suite's new step is shown on a planted fault, its lines matching the clock pace's, numbers aside.
- The engine's start and the first scene's load stay as long, since no step shortens them ([Godot Suites Sharing One Engine](godot-suites-sharing-one-engine.md)).

## Timing In A Check

- A check times what it plays in game seconds counted from physics steps.
- A check that waits a stretch of game time awaits `physics_frame`, never a count of frames, since a coarse frame holds several physics steps.
- A check that samples once a frame, such as an input pressed and let go, or a body passing a point, keeps a step of 60, since a coarse step can skip the event.

## The Check

- A runner test holds that the setting reaches Godot as `--fixed-fps`.
- The Steady Cases Check refuses a check script that times a play by `Time.get_ticks_msec()` or `Time.get_ticks_usec()` ([Steady Cases Check](../../tools/specs/steady-cases-check.md)).
- A wait on a count of frames stays with the builder's reading, since code cannot tell it from a check that samples each frame.

## Related

- [Deterministic Simulation](../gamedev/deterministic-simulation.md)
- [Godot Suites Sharing One Engine](godot-suites-sharing-one-engine.md)
