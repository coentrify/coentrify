# Browser Saves

A save in a browser is the browser's to delete, so the player can carry the save out of the browser, and the game notices a write that failed.

Relevant for: a game in a browser that keeps progress between sessions.

## Why

A file on a disk stays until somebody deletes it. A browser clears everything one site stored in a single stroke, the backup beside the save included.

## What The Browser Deletes

- Storage is best effort by default. A browser short of room deletes all a site stored at once.
- Safari deletes all a site's scripts stored after seven days of using Safari without touching that site. A game added to the home screen is spared.
- A private window forgets everything when it closes.
- `navigator.storage.persist()` asks the browser to spare the site. The game asks once there is progress to lose, since Firefox shows the player a prompt.
- A copy that outlives all of this lies outside the browser: a file the player exports and imports, or an account.

## Where A Save Belongs

- A save belongs to the exact address, `https`, name and port. A game that moves to another address brings its saves over before the old one closes.
- In a frame on another site, such as a game portal, the storage belongs to that site and the game together. A player who meets the game on two sites has two saves.
- Saves go to IndexedDB, and `localStorage` holds settings alone, with 5 MiB for the whole site.
- A transaction is written whole or not at all, which stands in for the rename in [Save Games](../gamedev/save-games.md). A save asks for `durability: "strict"`, since a relaxed one reports done before the data has surely reached the disk.

## Refusals

- A write fails once the quota is full, and reading `localStorage` alone can throw where the player blocks storage. The game then plays on, and tells the player that nothing is kept.
- Two tabs of one game write over each other. The game holds a Web Lock while it runs, and a second tab says that the game is open elsewhere.

## The Check

- A test exports a save, clears all storage, imports the file and finds the progress intact.
- A test makes every write fail, and expects the game to play on with its message.
- A test opens the game in two tabs, and expects one writer.

## Related

- [Save Games](../gamedev/save-games.md)
- [The Player Leaves The Page At Any Moment](the-player-leaves-the-page-at-any-moment.md)
