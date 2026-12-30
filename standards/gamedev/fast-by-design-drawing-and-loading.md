# Fast By Design: Drawing And Loading

How a game keeps its drawing cheap and its loading out of the frame of play, from its first line of real code. The rest of the design choices are in [Fast By Design](fast-by-design.md).

## Why

A scene drawn one object at a time, or one that loads in the middle of play, hitches, and the choice is cheap only before content stands on it.

## Drawing

- Draw calls are batched, and many copies of one mesh are instanced.
- Sprites and small textures share an atlas, so a scene changes texture rarely.
- What the camera cannot see is culled, and a far object takes a lower level of detail ([Levels Of Detail](levels-of-detail.md)).
- A web game never reads the page's layout in the frame loop, since a read after a write lays the page out again.

## Loading

- Nothing loads during a frame of play: a level, a sound or a texture loads ahead, streamed in the background.
- Whether a world is loaded whole or in pieces is read off its memory on the smallest device ([A World Remembers: Loading And Unloading](a-world-remembers-loading-and-unloading.md#whole-or-in-pieces)).
- Shaders are compiled and warmed before play starts, so a first effect never hitches.
- What is used for the first time in play, such as an effect, a weapon or a menu, was used once behind the loading screen. The cold run of the [Frame Time Check](../../tools/specs/frame-time-check.md) proves it.
- The time from the start to play has a budget in the workspace docs, measured with empty caches on the slowest target.
- A loading bar moves with the work done, and never waits at its end.
- Authored files are converted ahead into the formats the runtime reads, so the runtime never parses an authoring file or ships an authoring tool.

## Related

- [Three.js Compiles For What It Draws Into](../threejs/threejs-compiles-for-what-it-draws-into.md)
- [Files Unpack In Memory](../browser-games/files-unpack-in-memory.md)
- [Fast By Design](fast-by-design.md)
- [Levels Of Detail](levels-of-detail.md)
- [Frame Budget](frame-budget.md)
