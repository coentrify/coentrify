# Generated Worlds

How a world made by a generator, such as terrain from noise or a level from rooms, is seeded, saved and streamed, so every visit builds the same world and a save holds only what the player changed.

## Why

A generated world saved whole grows with every step the player takes, and one whose chunks depend on the order they were built in shows seams.

## The Seed

- The world takes one seed, and the generator rebuilds any part of it from that seed alone ([Design By Decomposition](../behavior/design-by-decomposition.md)).
- Each chunk's own seed is the world's seed hashed with the chunk's coordinates (coordinate hashing), never a number drawn in the order the chunks were built.
- Content that crosses a chunk's edge, such as a tree or a cave, is computed from the neighboring chunks' seeds too, so chunks built in any order meet without a seam.
- A noise or a procedural material is kept as its saved graph with its seeds, and the maps or the baked noise are built from the graph by a command, never edited by hand.

## The Save

- A save holds the seed and the chunks the player changed (a delta save), and the generator rebuilds every other chunk.
- A change to the generator that would move an unchanged chunk under a save is a change of the save's version, migrated like any other ([Save Games](save-games.md)).

## The Streaming

- The world loads and unloads in chunks within a view distance of the viewer, on worker threads that leave cores free for the game ([Fast By Design](fast-by-design.md)).
- The work that must run on the main thread stops at a budget per frame, about half a frame by default, and carries the rest to the next frame ([Frame Budget](frame-budget.md)).

## The Check

- A test builds the same chunks in two orders and fails on any difference.
- A test saves a world with a change, reloads it and fails on any chunk that differs from before the save.
- A change also stands after its chunk has unloaded and loaded again in one session ([A World Remembers](a-world-remembers.md#the-check)).

## Related

- [A World Remembers: Loading And Unloading](a-world-remembers-loading-and-unloading.md)
- [Design By Decomposition](../behavior/design-by-decomposition.md)
- [Fast By Design](fast-by-design.md)
- [Levels Of Detail](levels-of-detail.md)
- [Collision Proxies](collision-proxies.md)
