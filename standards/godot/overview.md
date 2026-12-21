# Overview

The Godot standards: what holds for Godot 4 alone, such as its command line in tests, its display servers and the state that outlives a scene. The gamedev standards stay engine-neutral and link here for the how.

- [Godot Craft Terms](godot-craft-terms.md) - the established terms of the crafts the Godot standards cover, such as headless and drawn runs, simulation timing, test isolation
- [Godot Drawn Runs On A Locked Screen](godot-drawn-runs-on-a-locked-screen.md) - a run that needs a picture refuses at once while the screen is locked
- [Godot Drawn Suites](godot-drawn-suites.md) - a suite that reads instanced or drawn state runs drawn, and a headless run of one refuses
- [Godot Exports Pack What The Game Reads](godot-exports-pack-what-the-game-reads.md) - a script reads an asset through `load()`, or the file it reads by its path is kept as it is and named in the include filter
- [Godot Steam](godot-steam.md) - GodotSteam pinned and hash-checked, one autoload that starts Steam only under Steam, and its app ID held to `steam.json`
- [Godot Suites On A Fixed Step](godot-suites-on-a-fixed-step.md) - whole-game suites step with `--fixed-fps` and time their play by physics steps
- [Godot Suites Sharing One Engine](godot-suites-sharing-one-engine.md) - suites of one scene run in one engine, with what outlives a scene put back between them
- [Godot Unit Tests Without A Scene](godot-unit-tests-without-a-scene.md) - a rule over data lives in a class with no Node, tested by a script with no scene
- [Godot: A Pool Task Never Waits On The Pool](godot-a-pool-task-never-waits-on-the-pool.md) - a load that waits on its own low-priority tasks hangs on a machine with few cores
