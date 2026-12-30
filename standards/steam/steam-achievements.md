# Steam Achievements

The achievements a game holds on Steam, unlocked through the engine's Steam addon, with a run without Steam left as it was. What an achievement marks is in [Achievements](../gamedev/achievements.md).

## Why

An achievement that fails silently, or a game that needs Steam to start, costs players and a review.

## On Steamworks

- Each achievement is made on Steamworks under a fixed API name in upper snake case, such as `FIRST_CATCH`.
- The achievements are published on Steamworks before a build that unlocks them goes out.

## In The Game

- The game unlocks an achievement once, at the moment the player earns it, through the engine's Steam addon ([Godot Steam](../godot/godot-steam.md)).
- The API names live in one place in code, matched to Steamworks.
- The addon is pinned to a version and its download hash-checked.
- A run without Steam, a check's run included, starts no Steam connection, unlocks nothing and plays as ever.
- A test holds the app ID in the game's code equal to `app` in `steam.json` ([Steam Depots](steam-depots.md)).

## Related

- [Achievements](../gamedev/achievements.md)
- [Steam Depots](steam-depots.md)
- [Steam Pipeline](steam-pipeline.md)
