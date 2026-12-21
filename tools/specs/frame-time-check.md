# Frame Time Check

A spec for the check that runs a game's benchmark scene and holds its frame times to the frame budget, per system ([Frame Budget](../../standards/gamedev/frame-budget.md)).

## Where It Runs

- In the main checks of every landing that changes the game's runtime code, from Alpha on. A landing of docs, assets alone or tests passes it by.
- Before Alpha, once at each phase gate from the First Playable on, headless and drawn, as a reading for the gate, never in a landing's checks.
- From Alpha on, drawn once before a version is released, since a headless run draws nothing and times no drawing.
- Through the Quiet Runner, headless in a landing, muted and off the director's screen ([Quiet Runner](quiet-runner.md)).

## What It Does

- The check runs the benchmark scene, seeded, for a set time after a warm-up, so loading and the first frames never count.
- The check reads the budget and its split per system from the workspace docs, where the Frame Budget standard keeps them.
- The check reports the 95th and the 99th percentile frame times, the worst frame, and the time each system took at the 99th percentile.
- A headless run holds the systems it times to their shares, and its last line says drawing was not timed.
- A drawn run turns off the wait for the display's refresh, and holds the whole frame and the graphics card's time.
- A 99th percentile past the budget fails, naming each system past its share, its time beside its share, and the fix: profile that system ([Profile Before Optimizing](../../standards/gamedev/profile-before-optimizing.md)).
- A worst frame past twice the budget fails as a hitch, naming the frame's number and the system that took longest in it.
- The check closes on one line, `passed: <p99> ms of <budget> ms` or `failed: <systems>`, so even its tail shows its verdict.
- The check runs on the machine the project names for it, so its numbers compare from run to run, and prints the machine's load at the start, since a loaded machine reads slow.

## The Check

- A scene whose 99th percentile stays within the budget passes, and its last line names the time and the budget.
- A scene whose physics takes past its share at the 99th percentile fails, naming physics, its time and its share.
- A headless run's last line says drawing was not timed, and a drawn run of a scene whose drawing takes past its share fails, naming drawing.
- A scene with one frame past twice the budget fails as a hitch, naming the frame and its slowest system.
- The frames of the warm-up never count, so a slow first frame passes.
- A landing of docs alone runs no benchmark.
