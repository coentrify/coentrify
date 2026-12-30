# Navigation

How enemies and other characters find their way through a level, on a navigation mesh built from the level's own collision.

## Why

A navigation mesh drawn apart from the level sends a character into a wall or past a gap it cannot cross, and one built for the wrong body size gets it stuck.

## The Mesh

- The navigation mesh is built from the collision geometry, never drawn by hand ([Collision Proxies](collision-proxies.md)).
- Each size class of character has its own mesh, built from its radius, its height, its steepest walkable slope and its highest step.
- A crossing the mesh cannot hold, such as a jump, a ladder or a door, is a link of its own, which the character uses with its own animation ([Asset Traits](asset-traits.md)).
- A door that opens, closes or locks changes its link alone, and the mesh stays as it is.
- A change to the level itself, such as a wall that breaks, rebuilds the tiles it touches, never the whole mesh.

## The Limits

- The navigation mesh is never the collision, and never the path an animation follows.
- Characters in a crowd avoid each other locally, on top of the path.

## The Check

- An enemy is judged by its progress: one that has a way to the player and comes no nearer for a few seconds is stuck, and is logged with its place.
- A test walks each size class between the level's marked points, and fails on a path that is missing or that crosses where its body cannot pass.

## Related

- [Collision Proxies](collision-proxies.md)
- [Asset Traits](asset-traits.md)
- [Fast By Design](fast-by-design.md)
