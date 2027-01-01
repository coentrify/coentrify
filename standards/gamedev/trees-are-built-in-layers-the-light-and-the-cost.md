# Trees Are Built In Layers: The Light And The Cost

Relevant for: a 3D game with trees or bushes.

How the leaves of a crown are lit as one, and how the crown is kept cheap. The layers themselves are in [Trees Are Built In Layers](trees-are-built-in-layers.md).

## Why

A crown is hundreds of flat cards that overlap. Lit card by card, they look like paper, and drawn card by card, they cost more than the tree is worth.

## The Light

- The directions the leaves are lit by (normals) are taken from a round shape around each clump, in the modeling tool. One round shape around the whole crown turns the tree back into a ball.
- Light through the leaves stops where something else shades them, so a tree behind a hill never glows.

## The Cost

- Leaf cards overlap, and each pixel is paid for again with every card over it, the card's empty corners included. A card is cut close to its leaves, as long as the added triangles cost less than they save.
- The dark heart hides the cards behind it, so fewer are drawn.
- A leaf picture thins out in its smaller versions (mipmaps). Each version is made to keep the share of leaf the first one has.

## Sources

- [Airborn: Trees](https://simonschreibt.de/gat/airborn-trees/), Simon Schreibt, on leaves lit by the round shape inside them, which also hides the ones behind it.
- [Vegetation Procedural Animation And Shading In Crysis](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis), GPU Gems 3, on light through leaves that stops in the shade.
- [Computing Alpha Mipmaps](https://the-witness.net/news/2010/09/computing-alpha-mipmaps/), Ignacio Castaño, on leaves that vanish with distance.

## Related

- [Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md)
- [Levels Of Detail](levels-of-detail.md)
- [Frame Budget](frame-budget.md)
