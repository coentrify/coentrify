# Frame Budget

The time a frame may take, set by the slowest device the game targets and split per system, measured on a benchmark scene at the stages where measuring pays.

## Why

A budget per system names where a slow frame went, and measuring only at its stages keeps the work fast while gameplay is still found.

## The Budget

- The slowest device the game targets sets the budget, 16.67 milliseconds a frame at 60 frames a second, and the target devices are named in the workspace docs.
- The budget is split per system, such as update, physics, drawing, the interface and audio, in milliseconds, with a margin left free, and the split stands in the workspace docs.
- A system's share is set at the First Playable, when the systems stand, and moves only by the director's call.

## The Benchmark Scene

- A game has a benchmark scene: its heaviest scene, seeded, such as the most enemies, effects and props at once, run through the Quiet Runner ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- The heaviest view of a large world is found by code, never guessed: the camera stands at marked places across the world, turns a full circle at each, and the slowest views are listed with their place.
- A headless run draws nothing, so it times the game's own code alone, such as update and physics.
- A drawn run, with no window and no wait for the display's refresh, times drawing, the graphics card's time apart from the processor's.
- A run is judged by its slowest frames, the 99th percentile and the worst frame, never by the average ([Smooth At Any Frame Rate](game-design-laws-quality.md#smooth-at-any-frame-rate)).
- A run reports the time each system took, so an overrun names its system.
- A frame under the display's refresh cap reads as the cap, so a setting's cost is timed by drawing the 3D at twice the window's size, as a relative measure only.

## When It Is Measured

- Before Alpha, the benchmark scene runs once at each phase gate from the First Playable on, headless and drawn, as a reading for the gate, never in a landing's checks.
- From Alpha on, where a pass is fine-tuning across the game, the Frame Time Check runs headless in the main checks of every landing that changes the game's runtime code ([Frame Time Check](../../tools/specs/frame-time-check.md)), and drawn before a version is released.
- A budget timed on a faster machine than the slowest target device says nothing of that device, so the report names the device unverified until the scene ran there.
- A frame so slow that it blocks play is a bug in any phase, filed and fixed where the time goes ([Dev Tiers](../behavior/dev-tiers.md)).
- An overrun found at a gate before Alpha is filed for Alpha, unless it hurts the current phase's goal.

## Related

- [The Canvas Has A Pixel Budget](../browser-games/the-canvas-has-a-pixel-budget.md)
- [Fast By Design](fast-by-design.md)
- [Profile Before Optimizing](profile-before-optimizing.md)
- [Game Phases: Development](game-phases-development.md)
- [Response Time Limits](../psychology/response-time-limits.md)
