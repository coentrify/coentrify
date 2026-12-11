# Fast By Design

A game is built fast from its first line of real code, through choices that cost nothing on the first day and a rewrite once content stands on them, so smoothness never waits on a profiler.

## Why

Most slowness is designed in, and a design choice made early keeps the work free of measuring while gameplay is still found.

## When

- From the First Playable on, in the real game's code ([Game Phases: Design](game-phases-design.md#first-playable)).
- A prototype is thrown away, so it stays free of these choices ([Prototype Mode Is Speed First](../behavior/prototype-mode-is-speed-first.md)).
- These choices are made in the design of a system, never measured first: measuring waits for its stage ([Frame Budget](frame-budget.md)).

## Memory

- Nothing is allocated in the frame loop. Bullets, particles, hit events and anything else made and dropped often come from a pool and go back to it.
- A list a system fills each frame is cleared and reused, never made new.
- A string is never built in the frame loop, a label's text set only when its value changes.

## Data

- A system with many entities keeps them as plain data laid out the way it is walked: an array per field, a typed array for numbers, so a pass reads memory in order.
- A set of flags is one integer and its flags bits: collision layers, input state, an entity's components and a tile's properties, so a test is one operation, `(mask & SOLID) !== 0`.
- A lookup by name in the frame loop is resolved once, to an index or a reference, at load.

## Work

- A question about what is near, such as what a bullet hits or who hears a sound, goes through a spatial partition, such as a grid of cells, never through every pair.
- Work is done only on what changed: a dirty flag on a transform, a cache on a derived value, an event where a poll would ask every frame.
- Heavy work, such as pathfinding or a big search, is spread over frames, a slice per frame, or moved off the main thread.
- Far, hidden or idle things update less often or sleep, and wake on an event.
- A simulation whose result the player only watches, such as cloth on a still figure or a wall that crumbles the same way each time, is baked to keyframes, shape keys or a flipbook. A simulation runs live only where play changes it.
- Script in the frame loop, in an engine's own scripting language, is statically typed, so its virtual machine skips boxing values and looking up calls.
- A pure computation the frame budget finds slow, such as a numeric loop over many values, moves to native code. Script that mostly calls the engine gains little from native code and stays in script.

## Drawing

- Draw calls are batched, and many copies of one mesh are instanced.
- Sprites and small textures share an atlas, so a scene changes texture rarely.
- What the camera cannot see is culled, and a far object takes a lower level of detail ([Levels Of Detail](levels-of-detail.md)).
- A web game never reads the page's layout in the frame loop, since a read after a write lays the page out again.

## Loading

- Nothing loads during a frame of play: a level, a sound or a texture loads ahead, streamed in the background.
- Shaders are compiled and warmed before play starts, so a first effect never hitches.

## Related

- [Frame Budget](frame-budget.md)
- [Profile Before Optimizing](profile-before-optimizing.md)
- [Smooth At Any Frame Rate](game-design-laws-quality.md#smooth-at-any-frame-rate)
