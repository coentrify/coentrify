# Save Games

A player's save survives every update of the game, a crash in the middle of a write and a damaged file.

Relevant for: a game that keeps progress between sessions.

## Why

A lost save takes hours of play at once, and few players start again.

## How To Apply

- Every save holds the version of its format from the first build that writes one.
- A change to the format raises the version and adds one migration from the version before, and a load runs every migration in order.
- A save from a newer version than the game knows is left untouched, and the player is told.
- A save is written to a temporary file, flushed, and renamed over the old one, so a crash leaves the old save whole.
- The save before the last stays beside it as a backup.
- A folder a sync service reaches changes in ways the game never made ([Save Games: A Folder A Sync Reaches](save-games-a-folder-a-sync-reaches.md)).
- A load checks the file whole, such as by a checksum, and a damaged one is kept aside and the backup loaded, with a word to the player.
- What belongs together is saved together, such as the coins paid and the thing bought, so a crash between the two never takes one and leaves the other out.
- A save never waits for the network, such as for a copy in the cloud or a message to the studio.
- A save holds state by stable ids, never by a position in a list or a scene's path, which move as the game grows.
- A save is data alone, and a load runs no code a file brings, such as a Godot resource file with a script inside.
- Settings live in a file of their own, so a damaged save keeps them.

## The Check

- A save from every released version stays in the tests, and each one loads in the current build with its progress intact.
- A test cuts a save in half, loads it and expects the backup.
- An old save in the tests stands in the middle of a quest, and its reward comes once.
- A test ends the game at each step of a purchase and loads it. The coins and the thing have changed hands together, or neither has.

## Related

- [Save Games: A Folder A Sync Reaches](save-games-a-folder-a-sync-reaches.md)
- [A World Remembers](a-world-remembers.md)
- [Browser Saves](../browser-games/browser-saves.md)
- [Generated Worlds](generated-worlds.md)
- [Devbox](devbox.md)
- [Checks Run The Shipped Build](checks-run-the-shipped-build.md)
