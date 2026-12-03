# Design By Decomposition

A thing is designed as a tree of parts, composed from its references down to the parts the build makes, and each part is decided one level up and one level down.

## Why

A thing designed as one whole leaves its small parts undecided: a surface without its material, a small part that does not read, a part sized against the whole and not against what it sits in. Decided in its place, each part gets its own decision.

## Three Ways To Design

- Composition from references, for a thing that exists in the world: one or more references are found first, then decomposed. Most things are designed this way.
- Engineering from the need, from first principles, for a thing whose world has rules other than reality's. For a thing that exists, engineering from the need reinvents the wheel.
- Composition for a UI: a page into its regions, a region into its components, a component into its parts.

## The Part Tree

- The thing is decomposed into a tree of parts, down to the parts the build makes.
- Each part first answers why it is like this and what qualities it has. The answers grow more specific toward the leaves: the whole thing's why is broad, and a leaf's is narrow and concrete.
- A part's material, texture and size follow from its why and its qualities, never the other way round. A porch exists to shelter the door and to be stood on outdoors, so it is sheltered, walked on and weathered, and its floor, walked on outdoors under a roof, is worn planks.
- Each part is decided against its parent and its children alone: its material, its texture, its size, how it sits in its parent and how it holds its children.
- A part is judged one level up and one level down, never from the top node, so each decision keeps its focus and its scope.

## How To Apply

- An asset's ticket holds its part tree in its Solution before the build, each part with its why, its qualities and what varies from copy to copy, and each leaf with its material and texture ([Asset Layers](../gamedev/asset-layers.md#how-to-apply), [Dequantization](../gamedev/game-design-laws-own-style.md#dequantization)).
- Asset Layers stays the chain from the style to the files, between assets. Decomposition works inside one asset, between its spec and its files.
- A screen's design walks its tree the same way, from the page to the parts of its components ([Walk The User's Journey](../ui/walk-the-users-journey.md)).
- A builder's self-review walks the tree, one part at a time, and reads each part's material back against its why.

## Related

- [Asset Layers](../gamedev/asset-layers.md)
- [Asset Layers: Parts And Stand-Ins](../gamedev/asset-layers-parts-and-stand-ins.md)
- [Walk The User's Journey](../ui/walk-the-users-journey.md)
- [Docs Are Hierarchical, Explicit And Short](../docs/docs-are-hierarchical-explicit-and-short.md)
