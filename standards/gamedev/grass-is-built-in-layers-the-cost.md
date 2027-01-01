# Grass Is Built In Layers: The Cost

Relevant for: a 3D game with grass.

What grass costs per frame, and how a field ends without a line. The layers themselves are in [Grass Is Built In Layers](grass-is-built-in-layers.md).

## Why

No field is drawn to the horizon. The blades stop somewhere, and the eye goes straight to the place where they do.

## The Cost

- Grass is drawn near the camera and culled by cells ([Levels Of Detail](levels-of-detail.md#scatter)).
- The dark at the root is a color. A real shadow from each blade costs far more, and belongs to the nearest ones at most.
- The dark at the root takes the color of the scene's shade, since a gray one makes a sunny field look dirty ([Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md#shade-has-a-color)).
- Grass still takes the shadows of trees, houses and characters.

## Where The Field Ends

- A blade has shrunk into the ground before its cell is dropped.
- Each blade shrinks at a distance of its own. A field that shrinks at one distance has a ring around the player that walks along.
- The ground beyond carries on with the color and the patches of the field, and is as light as the field is.
- How far the blades reach is judged from the game's own camera. A camera on a hill sees the end that a camera in the field never does.

## The Check

- A clip walks toward the end of the field and turns, and a still is taken from the highest point the player reaches. Somebody who did not build the field is asked where the grass stops, and cannot say.

## Sources

- [10 Stylized Foliage, Grass And Wind Tricks](https://x.com/Kong_Hank/status/2138970278717804911), on roots that are tinted and never black, and on blades that shrink into the hill.

## Related

- [Snow Is Built In Layers: The Cost](snow-is-built-in-layers-the-cost.md)
- [Frame Budget](frame-budget.md)
