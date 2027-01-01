# Grass Is Built In Layers

Relevant for: a 3D game with grass.

Grass is a stack of layers, each with a switch of its own and a known sign when it is missing. Green blades spread over a plane are none of them.

## Why

Grass repeats one blade thousands of times, so one wrong setting fills the picture. More blades cost the most and never mend it.

## The Layers

| Layer | What it does | Without it |
| --- | --- | --- |
| Color of the ground | starts each blade in the color of the ground under it | grass stands on the ground like on a plate |
| Lighter tip | goes from a dark root to a light tip, since little light gets down between the blades | the field is one flat green |
| Light of the ground | lights a blade the way the ground under it is lit, by the ground's normals | dark stripes flicker over the field, as every blade faces another way |
| Clumps | give blades that stand together a height, a lean and a turn they share | a machine has sown a lawn |
| Light from behind | glows through the blades toward a low sun | the field is cardboard at sunset |
| Wind | gusts that cross the field, strong at the tips and nothing at the roots ([One Wind Moves Everything](one-wind-moves-everything.md)) | the field is a photograph, or it slides over the ground |
| Passing | bends the blades away from feet and wheels, and lets them rise again | the player walks there as a ghost |
| Far field | fewer and simpler blades, then the ground's own color alone | a line crosses the field where the grass stops |

## Which Ones

- The game's style picks the layers ([The Look Of A Scene](the-look-of-a-scene.md#picked-for-the-style)). A simple style may want tufts with the first two alone.
- The color of the ground, the lighter tip and the light of the ground come before any more blades.
- A detailed style can light a near blade by its own shape, and go over to the light of the ground with distance.

## When It Looks Off

- Striped or noisy: the light of the ground.
- Like a carpet: the clumps, then the color of the ground.
- Sliding: the wind, which has to be nothing at the root.
- Too busy: the step from root to tip is too strong.
- Something is lost in it: what the player has to find stands in short grass or above it ([What Matters Reads Against Its Background](what-matters-reads-against-its-background.md)).

## The Cost

What grass costs, and how a field ends without a line, is in [Grass Is Built In Layers: The Cost](grass-is-built-in-layers-the-cost.md).

## The Check

- Each layer is switched off and on in one still from the player's eyes, in one from high above and in a clip of a walk through the field. A layer nobody misses goes.
- The field is seen toward a low sun and away from it.

## Sources

- [GodotGrass](https://github.com/2Retr0/GodotGrass), a demo in Godot, on root and tip, clumps and wind.
- [How Stunning Visual Effects Bring Ghost Of Tsushima To Life](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/), Sucker Punch, on grass that a rider pushes aside.
- [10 Tricks That Make Indie 3D Look Pro](https://x.com/Kong_Hank/status/2138581990542868943), on the color and the light of the ground.

## Related

- [Ground Is Built In Layers](ground-is-built-in-layers.md)
- [Trees Are Built In Layers](trees-are-built-in-layers.md)
- [A Reference Can Be Made](a-reference-can-be-made.md)
- [What Makes A Scene Look Fake](what-makes-a-scene-look-fake.md)
- [Fast By Design: Drawing And Loading](fast-by-design-drawing-and-loading.md)
