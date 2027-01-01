# Materials Are Proven First

The basic materials of a game are seen side by side, on one shape in one light, before the first asset wears them.

## Why

A shared shader without a setting for metal turns every metal into light gray paint. Hundreds of assets are then tuned by color alone, and each is called plastic with nobody looking one step down.

## The Sample

- The style sample holds the basic materials the game's style uses, such as a shiny and a dull metal, glass, wood, cloth, rubber, plastic, stone and skin.
- A flat style that draws all of them alike says so, and proves its palette the same way.
- A stranger names each material from the picture alone, before the first asset is made ([A Cold Look Judges The Result](../behavior/a-cold-look-judges-the-result.md)).
- A material nobody can name goes back to its shader, its light or its texture.
- The picture is drawn again whenever the shared shader or the light changes.

## Metal

- Metal shows nothing but what it reflects, so the sample's light holds a sky, a horizon and a darker ground (environment map). In front of an empty background the best metal is gray, whatever its settings.
- The game's own places give metal the same. An indoor place reflects its own room, never the sky outside ([The Surroundings Light The Scene](the-surroundings-light-the-scene.md)).
- A thing with metal that can be moved is looked at in the places it can come to, since metal that shines in one room comes out black in a room that gives it nothing ([A Part Names What It Touches](../behavior/a-part-names-what-it-touches.md#a-place-is-touched-too)).
- Fine scratches and a touch of unevenness break the reflection, since a flawless one belongs to a mirror.

## The List

- Every material is named by its role, such as bent chrome trim, in one shared list.
- An asset picks a role and never a color. A role the list lacks is made for the list first ([A Base Is Made With The Same Care](../behavior/a-base-is-made-with-the-same-care.md)).
- A pattern is sized to the thing that wears it, and lies in the thing's own space, since a pattern in the world's space slides as the thing moves.

## A Remark On A Material

- One asset that looks like plastic can be the asset's own fault. The same remark on a second asset is about the material, and the next round is one of the material alone.

## Held By Checks

- A project's own check refuses a script or a scene that sets a color where a role belongs.
- A setting that changes no pixel in the material's picture is refused, since a setting without effect gives no error.

## Related

- [Asset Layers](asset-layers.md)
- [Model Surfaces](model-surfaces.md)
- [The Look Of A Scene](the-look-of-a-scene.md)
- [Shift Left](../behavior/shift-left.md)
