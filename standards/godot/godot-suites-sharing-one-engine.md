# Godot Suites Sharing One Engine

Suites that load one scene run one after another in one Godot, the scene built afresh for each, with what outlives a scene put back between them.

## Why

Each whole-game suite pays Godot's start and the first build of its scene, seconds that no frame step shortens, 15 to 20 in one project. In one engine the start and the cached resources are paid once, and a later suite's build takes under half the first. A suite run beside others also inherits what the last one left behind, such as a paused tree, so a group holds only with that state put back.

## The Group

- A group script runs several suites by their own arguments, the scene built afresh for each.
- Before each suite, the group puts back what outlives a scene: the tree's pause, `Engine.time_scale`, `Engine.max_fps`, the mouse mode and every pressed action.
- Each suite's lines stand between a start and an end marker with its exit code, so its verdict is its own.
- A suite that fails in its group runs again alone, and that verdict stands.
- Drawn suites, suites heavy in memory and suites of another scene run alone.

## The Wrapper

- A suite reads its arguments and ends through one wrapper.
- Alone, the wrapper is the command line and the tree's quit. In a group, the wrapper is the suite's own arguments and its end.
- A scan refuses a quit of the tree, or a read of the command line, outside the wrapper.

## Statics

- A static var lives as long as the engine, so a static that holds game state is reset per suite, or avoided.
- No static holds a Callable past its script's end, since Godot can crash as it quits.

## The Check

- A test of the group plants a crash and an unread end, and each fails its suite alone.
- A suite's lines matching alone and grouped is shown once per suite, numbers aside.

## Related

- [Godot Suites On A Fixed Step](godot-suites-on-a-fixed-step.md)
- [Godot Drawn Suites](godot-drawn-suites.md)
- [Quiet Runner](../../tools/specs/quiet-runner.md)
