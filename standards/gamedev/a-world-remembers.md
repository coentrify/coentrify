# A World Remembers

What the player changed in a place is still changed when they come back, in a handmade world as in a generated one, because the change is kept apart from the place that loads and unloads.

Relevant for: a world whose places unload while the player is away.

## Why

A place that unloads takes its state with it. The opened door is shut again, the emptied chest is full, and the world shows itself as a set that is put up anew each time.

## The Small World First

- An open world starts as one small piece with everything in it that the whole will do, such as a village, a forest and a hidden cave, a few people with a day of their own, a task that leads across all three, and a save ([A Few Before Many](../behavior/a-few-before-many.md)).
- The piece grows once The Check on this page passes in it, since a fault in how one place is remembered comes back in every place added.

## What Is Kept

- Each thing the player can change has a name that never changes, given by where it belongs, such as `mill/east-door`, or by its chunk and its role in a generated world. An engine's own number for the thing, or its place in a list, changes with the next build ([Save Games](save-games.md)).
- Code refuses two things with one name.
- A record of the world holds each change under that name. The place is built as its maker left it, and then takes its changes from the record.
- A thing that is not loaded keeps its entry, and never writes its starting state over it.
- Each kind of change has a stated life: until the player leaves, for some days of the game, or for good. A footprint fades, and a burned bridge stays burned.
- The save writes the record. The record alone is no save, since it is gone when the game closes.

## While Nobody Is There

- What people do in an unloaded place is worked out from the time that passed when the player returns, never played out unseen: at eight the baker stands at the oven.
- A world whose own life is the game goes further: people out of sight move as points on a map of roads, and what happens between them is a sum. A point becomes a person at one distance and a point again a little farther out, so nobody flickers at the border (hysteresis).
- What happened out there reaches the player as news, where somebody could have seen it ([Word Of A Deed Travels](word-of-a-deed-travels.md)).
- Whoever a task needs has their place and their state in the record, so no task hangs on a place being loaded.

## The Check

- A test opens a door, goes away until its place has unloaded, comes back and finds the door open. The test proves first that the place did unload, since one that never left passes for nothing.
- The test fails once with the record switched off, before anybody trusts it.
- The same test runs for each kind of change: taken, moved, broken, dropped and killed.
- A test saves elsewhere, closes the game, loads, goes back and finds the door open.

Rests on: [Presence](../psychology/presence.md).

## Sources

- [Procedural Worlds](https://github.com/TheMarco/godot-game-skills/blob/main/skills/godot-procedural-worlds/SKILL.md) in Godot Game Skills, for names that hold and for the door.
- [Inside The AI Of S.T.A.L.K.E.R.](https://www.gamedeveloper.com/pc/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-), Dmitriy Iassenev, 2008, on people who live on far from the player.

## Related

- [A Day And A Place Of Their Own](a-day-and-a-place-of-their-own.md)
- [A World Remembers: Loading And Unloading](a-world-remembers-loading-and-unloading.md)
- [Generated Worlds](generated-worlds.md)
- [Save Games](save-games.md)
- [Wayfinding](wayfinding.md#the-edge-of-the-world)
