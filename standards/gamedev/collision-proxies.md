# Collision Proxies

How a 3D asset collides: through a simple shape of its own, never through the mesh the player sees.

## Why

A render mesh is costly to collide against and catches on its own details, so the player snags on a bolt or falls through a seam.

## The Shape

- An asset collides as a few primitives, such as boxes, spheres and capsules, or a few convex pieces, never as its render mesh.
- The proxy follows the asset's silhouette closely where the player touches it, and loosely elsewhere.
- A shot, a look or a sound gets a shape of its own where a body's shape is too coarse, such as a fence that stops a body and lets a shot through.
- The proxy has no holes and no gaps between its pieces.
- A surface a body slides over, made of several pieces, shares its exact edges with no T-junctions and is one compound body, so a sliding body never snags on an inner edge (ghost collision).
- A proxy is sized in meters at the asset's real size, within the range the physics holds well ([Deterministic Simulation](deterministic-simulation.md)).
- A vehicle's body collides as one simple box ([Driving Feel](driving-feel.md#collisions)).

## Terrain

- Terrain collision is built only around the player, and moves with the player.
- A far object that needs the ground, such as a distant enemy, reads its height from the terrain's height data.

## The Check

- The proxy is checked in the test world: the player walks along the asset and into it, and nothing falls through, catches or stops at an invisible wall ([Asset Layers](asset-layers.md#the-test-world)).
- Code holds the proxy against the picture both ways: nothing solid in the picture lets a body through, and nothing invisible stops one.
- A model that loses its proxy on the way into the game fails the build.
- The proxy is shown in a capture of its own, drawn over the asset.

## Related

- [A Level Is Sized By The Body](a-level-is-sized-by-the-body.md)
- [Asset Layers](asset-layers.md)
- [Driving Feel](driving-feel.md)
- [Fast By Design](fast-by-design.md)
- [Generated Worlds](generated-worlds.md)
- [Navigation](navigation.md)
