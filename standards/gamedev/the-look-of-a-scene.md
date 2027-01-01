# The Look Of A Scene

Relevant for: a 3D game.

The rendering techniques that make a 3D scene look rich are picked for the game's own style, added one at a time in an order, and kept only where the picture is better with them.

## Why

A model reaches for bloom, fog and a filmic curve all at once, so its games look alike and run slowly. A plain scene with the right light beats a flat one under ten effects.

## Picked For The Style

- The art style decides which techniques belong ([Game Flavors: Art Style](game-flavors-art-style.md)). A realistic game asks for most of them. A flat, stylized one may want soft shadows and a tint of fog, and nothing on its surfaces.
- The style is built into the shapes, the materials and the light. The picture reads as the style with its last pass switched off, since a filter over the finished picture treats a face, a wall and a letter alike.
- A technique answers something the scene shows: caustics under water, planar reflection on a calm lake, subsurface scattering in skin, leaves or wax.
- A piece of nature, such as ground, grass, trees, snow or water, is built in layers, each with a switch and a known sign when it is missing ([Ground Is Built In Layers](ground-is-built-in-layers.md), [Grass Is Built In Layers](grass-is-built-in-layers.md), [Trees Are Built In Layers](trees-are-built-in-layers.md), [Snow Is Built In Layers](snow-is-built-in-layers.md), [Water Is Built In Layers](water-is-built-in-layers.md)).
- A scene that looks fake is traced from its sign to the one technique that is missing ([What Makes A Scene Look Fake](what-makes-a-scene-look-fake.md)).
- The picks stand in the game's style with their strength, so every scene shares them ([A Few Before Many](../behavior/a-few-before-many.md)).

## The Order

1. The tone mapping curve comes first, since it shifts every color judged after it.
2. The light and its shadows follow, on plain gray shapes ([Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md), [Light And Shadows](light-and-shadows.md)). The light of the sky and of the walls comes with them ([The Surroundings Light The Scene](the-surroundings-light-the-scene.md)).
3. The surfaces come next: roughness that varies, then a normal map, then procedural noise for wear ([Model Surfaces](model-surfaces.md)). Decals lie over them ([A Decal Shows What Happened](a-decal-shows-what-happened.md)).
4. Ambient occlusion then settles things on the ground, faint enough that nobody sees it as dirt.
5. The air is fog, by distance ([Depth Cues](depth-cues.md)), and what drifts in it ([What Drifts In The Air](what-drifts-in-the-air.md)).
6. The glow is last: emissive surfaces and bloom, on real light sources alone.

## Judging It

- Each technique is judged with it on and off, side by side, in the game, from the player's camera, by day and by night where the game has both.
- What the player has to find, such as a threat, a pickup or a way out, is captured where it is hardest to see: far off, in the shade, before its worst background, moving, in each weather and on the lowest graphics setting. Somebody who does not know the game names each, first in gray and then in color ([What Matters Reads Against Its Background](what-matters-reads-against-its-background.md#the-check)).
- A technique nobody can tell from its absence is left out.
- A technique the eye goes to before the game is turned down.
- The cost of each is measured on the benchmark scene, and a costly one is a graphics setting ([Frame Budget](frame-budget.md)).

## Related

- [Materials Are Proven First](materials-are-proven-first.md)
- [Visual Effects](visual-effects.md)
- [Antialiasing](antialiasing.md)
- [Asset Layers](asset-layers.md)
