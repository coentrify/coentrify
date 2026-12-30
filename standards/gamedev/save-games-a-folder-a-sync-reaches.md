# Save Games: A Folder A Sync Reaches

How saves survive a folder that something beside the game changes. Everything else about a save is in [Save Games](save-games.md).

Relevant for: a game whose saves a sync service or a player's own hand can reach.

## Why

A sync puts files together that two machines made apart, brings an old one back or takes one away. The game never made that state, and the next save writes over the only copy of somebody's evening.

## Names

- A save's name is drawn at random, never counted up, so two machines never give two saves one name.
- A name worked out from a file's content is tried on empty and zeroed files, which are alike on every machine.

## Which One Is Newer

- Each save holds the id of its playthrough and a count that rises with every save. The newer of two is read off the count, since a machine's clock can be set back.
- Two machines that both played on from one save hold two lines of it, and neither count makes one newer. The game keeps both, and the player picks, each shown by its place and its time played.

## Nothing Is Written Over

- A backup is replaced only by a later state of the same playthrough. Any other file found in its place is kept aside first.
- A file is removed only where all it holds stands in another file.

## The Check

- A test plays random histories on real files in a scratch folder, from a fixed seed: a start, a save, a kill after any single step, a file emptied, zeroed, deleted or locked, an old file put back, and two folders put together.
- After every history one thing holds: the newest play of each playthrough that a file held before a start is still held after it.
- The test is trusted once it has found a loss planted in a copy of the code.

## Related

- [Save Games](save-games.md)
- [Browser Saves](../browser-games/browser-saves.md)
- [Test Design](../tests/test-design.md)
