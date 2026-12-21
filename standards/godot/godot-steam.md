# Godot Steam

The Godot side of Steam: GodotSteam as the addon that unlocks achievements, and a run without Steam left as it was ([Steam Achievements](../steam/steam-achievements.md)).

## Why

A Godot game reaches Steam only through an addon, and an addon that loads in every run makes a check depend on Steam.

## How To Apply

- GodotSteam is the addon, as the GDExtension that matches the project's Godot version.
- The addon is pinned to a release, and its download checked against the release's hash before it is unpacked.
- One autoload owns Steam: it starts Steam only when the game runs under Steam, and every other script calls through it.
- In a headless run, a check's run or a run without the Steam client, the autoload starts nothing and every unlock does nothing.
- The app ID the autoload passes holds equal to `app` in `steam.json`, held by a unit test ([Godot Unit Tests Without A Scene](godot-unit-tests-without-a-scene.md)).
- The export of each platform packs the addon's library for that platform ([Godot Exports Pack What The Game Reads](godot-exports-pack-what-the-game-reads.md)).

## Related

- [Steam Achievements](../steam/steam-achievements.md)
- [Steam Pipeline](../steam/steam-pipeline.md)
