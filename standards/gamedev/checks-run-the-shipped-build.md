# Checks Run The Shipped Build

Relevant for: a game that ships as an exported build.

The build a player gets is checked as it ships: packed, on each target platform the project can reach, before it is uploaded.

## Why

A check run in the editor on the development machine never sees what the export leaves out or what one platform's GPU draws wrong. A game whose every check passed in the editor can fail at its first export, with a model missing from the pack or a font fallen back to the engine's default.

## How To Apply

- Every build the pipeline makes is started by a script, packed, before it is uploaded, for what only the build can show: that it starts, that every file is in it and that a save of the version before opens. The run plays no round of the game, since each system has its own cases ([Test Design: The Pyramid](../tests/test-design-the-pyramid.md#what-plays)).
- The run happens on each target platform the project can reach, a machine of that platform or a runner of the pipeline's.
- A target platform no machine reaches is named unverified in the build's report, never passed.
- A failed run blocks the upload and names the platform.
- The checks that read the drawn picture run once per reached platform, on a real GPU of that platform, since a renderer fault can show on one platform's GPU alone.
- The run stays quiet and off the director's screen, as every agent's run does ([Silent Runs](silent-runs.md)).

## The Start

- One run starts where a player starts, with no cache, no save and no cheat, and gets from the title through the menu into play.
- A second run starts from the save and the settings of the version before.
- Both runs read that sound reaches the output, with the system muted ([Silent Runs](silent-runs.md)).

- A third presses any input at any moment for about a minute, and looks for a crash alone ([Any Input At Any Moment](../tests/a-scripted-player-acts-at-a-persons-pace-halfway-through-an-input.md#any-input-at-any-moment)).

## The Source Assets

- A runtime read of a source asset by its file path, a model, a font or an image, fails in a build whose export packs only the imported resources.
- A static check refuses such a read unless the export packs that file. How each engine packs, and the check that reads it, stand in the engine's module, such as [Godot Exports Pack What The Game Reads](../godot/godot-exports-pack-what-the-game-reads.md).

## Every File Holds Something

- The check inside the packed build loads each file the product asks for by name, and fails on one that is missing or empty.
- A read that comes back empty says so. Code that swallows an empty file turns a missing sound into silence.
- Code that reads a file by hand, past the engine's own loader, is found by a search, and gives its reason or goes.
- A wait in the check is counted in time and never in frames alone, since a packed build draws faster than a test and gives up early.

## The Check

- The check is proven with one file taken out of the pack ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).

- The pipeline's run of the packed build exits non-zero on a failed check and names the platform, and the upload hangs on its exit code ([Gate Commits On Exit Codes](../commits/gate-commits-on-exit-codes.md)).
- The engine's static check refuses a source asset read by its path, run with the project's other checks.

## Related

- [Frame Budget](frame-budget.md)
- [Silent Runs](silent-runs.md)
- [Godot Exports Pack What The Game Reads](../godot/godot-exports-pack-what-the-game-reads.md)
