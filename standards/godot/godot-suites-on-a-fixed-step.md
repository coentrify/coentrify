# Godot Suites On A Fixed Step

A whole-game suite runs with `--fixed-fps`, and a check times what it plays in physics steps, never by the wall clock.

## Why

A suite at the clock's pace is mostly play watched in real time. With `--fixed-fps <n>`, Godot steps n frames per second of game time with no wait for the clock, while physics keeps its own ticks per game second. A suite can then take about a third of the time.

The rules that run in physics steps stay the same at every step. What is drawn, read or moved once a frame can differ at each of them, and sound keeps the clock's time while the frames run ahead. A fault can then live at one pace alone, such as a view that stands still in every second frame at 120.

## How To Apply

- A whole-game suite runs with `--fixed-fps`, set through a setting of the quiet runner ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- The step is the coarsest whose check lines match a run at the clock's pace, 20 frames a second by default.
- A suite's new step is shown on a planted fault, its lines matching the clock pace's, numbers aside.
- A landing keeps the coarsest step, so its time stays.
- The engine's start and the first scene's load stay as long, since no step shortens them ([Godot Suites Sharing One Engine](godot-suites-sharing-one-engine.md)).

## A Change Turns The Step

- A ticket that changes what is drawn, read or moved once a frame plays its suite once more, at a step drawn by a seed from 20, 60 and 120 other than its usual one. No landing repeats that run ([Test Design: The Pyramid](../tests/test-design-the-pyramid.md#what-plays)).
- A suite whose check samples once a frame draws from 60 and 120.
- A failure prints the step and the seed, so the run plays again the same.
- The turn is proven on a planted fault that shows at 120 alone, such as a camera moved in the physics steps.

## Timing In A Check

- A check times what it plays in game seconds counted from physics steps.
- A check that waits a stretch of game time awaits `physics_frame`, never a count of frames, since a coarse frame holds several physics steps.
- A check that samples once a frame, such as an input pressed and let go, or a body passing a point, keeps a step of 60, since a coarse step can skip the event.
- A check on a sound counts the sound's starts or waits on the sound's own position, never on a stretch of game time.

## The Check

- A runner test holds that the setting reaches Godot as `--fixed-fps`, and that a turned run passes a step from the set.
- The Steady Cases Check refuses a check script that times a play by `Time.get_ticks_msec()` or `Time.get_ticks_usec()`, or waits on a sound's `finished` or its `playing` ([Steady Cases Check](../../tools/specs/steady-cases-check.md)).
- A wait on a count of frames stays with the builder's reading, since code cannot tell it from a check that samples each frame.

## Related

- [Deterministic Simulation](../gamedev/deterministic-simulation.md)
- [Godot Suites Sharing One Engine](godot-suites-sharing-one-engine.md)
- [A Scripted Player Acts At A Person's Pace](../tests/a-scripted-player-acts-at-a-persons-pace.md)
