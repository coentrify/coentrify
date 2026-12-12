# Model Surfaces

How a 3D asset's surface is laid out and stored: its UVs, its texture maps and its materials, so it renders as it was painted in every engine and every light.

## Why

A surface stored the wrong way looks right in one light and wrong in the next, and a blurry part beside a sharp one shows at once.

## The UVs

- The texel density is the same across an asset and across the kit it stands in, set per tier, and checked by code.
- A seam sits on a hidden or a construction edge, never across a face the player sees.

## The Maps

- A color map is stored as sRGB, and a data map, such as a normal, roughness or metallic map, as linear.
- Ambient occlusion stays a map of its own, never baked into the base color, so the engine's own light is never doubled.
- Height data is 16 or 32 bits, in real units such as meters with 0 at sea level, and its vertical scale, offset and spacing are written beside the file, since raw formats store none of them.
- A map built from a procedural graph is the graph's output, rebuilt by a command, never edited by hand ([Generated Worlds](generated-worlds.md#the-seed)).
- A base color is never pure black or pure white, and metallic is 0 or 1, with values between only where two materials blend.

## The Materials

- A material property that animates, such as a glow or a damage tint, lives on a material of each copy's own, never on the one the copies share.

## Related

- [3D Model Review](3d-model-review.md)
- [Asset List Template](asset-list-template.md)
- [Levels Of Detail](levels-of-detail.md)
