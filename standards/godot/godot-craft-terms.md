# Godot Craft Terms

The established terms of the crafts the godot standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Exports](#exports) - what a packed build holds
- [Headless And Drawn Runs](#headless-and-drawn-runs) - runs with and without a picture
- [Simulation Timing](#simulation-timing) - game time stepped apart from the clock
- [Test Isolation](#test-isolation) - suites that share an engine, and tests with no scene

## Exports

- export preset - a target platform's export settings, kept in `export_presets.cfg`
- import remap - the `.import` entry that points a source path at its imported resource, so `load()` works in a build
- imported resource - the engine's own form of an asset, which an export packs in place of the source file
- include filter - a preset's list of extra files to pack, such as a level file Godot does not import
- PCK - the pack file an export writes, holding the game's resources

## Headless And Drawn Runs

- display server - Godot's layer for windows and screens, absent in a headless run
- GPU fence - a sync point the engine waits on, which stalls when the card is oversubscribed
- headless mode - running Godot with `--headless`, drawing nothing
- MultiMesh - a resource that draws many instances of one mesh, its instance data kept only when drawn
- rendering server - the engine server that draws, whose state a headless run lacks

## Simulation Timing

- deterministic simulation - a run that plays the same every time on the same input
- fixed timestep - game time advanced in equal steps, never by the wall clock
- `--fixed-fps` - the command line flag that steps a set number of frames per game second without waiting
- physics frame - one physics step, the `physics_frame` signal a check waits on
- physics tick rate - the physics steps per game second, kept apart from the drawn frames
- wall-clock time - real elapsed time, never used to time play in a check

## Test Isolation

- autoload - a singleton node that lives as long as the engine
- engine state - settings that outlive a scene, such as pause, `Engine.time_scale` and the mouse mode
- humble object - a thin node that calls a plain class holding the testable logic
- `SceneTree` script - a test run as a script extending `SceneTree`, with no scene loaded
- static variable - a value that lives as long as the engine, reset between suites
- test isolation - each suite starting from a clean state, whatever ran before it

## Related

- [Craft Terms](../docs/craft-terms.md)
