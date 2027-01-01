# Ground Is Built In Layers: Wet Ground

Relevant for: a 3D game with rain or wet ground.

What rain does to a street, a floor or a field, as four layers more. Rain in the air is in [Rain Falls Through The World](rain-falls-through-the-world.md). The other layers are in [Ground Is Built In Layers](ground-is-built-in-layers.md).

## Why

A wet street doubles every light in the scene, which is why it looks so good, and why a whole street turned into a mirror looks so wrong.

## The Layers

| Layer | What it does | Without it |
| --- | --- | --- |
| Wetness | makes rough ground darker and shinier | rain falls and nothing gets wet |
| Puddles | stand flat in the low spots, and mirror | water lies on a slope |
| Streaks | draw each lamp out toward the camera between the puddles | the street is dry, or a mirror |
| Rings | spread where drops land, more of them in heavier rain | the rain stops above the ground |

## How To Apply

- The four are one decision, since rain is seen in all of them.
- Rough, porous ground such as stone, brick and soil darkens most. Metal and glass hardly change color, and only get shinier.
- Puddles follow the height of the ground, so the relief comes first. The street between them stays rough.
- What stands under a roof stays dry, and so does the ground under a car that was parked before the rain.
- The ground dries slowly after the rain, the high spots first and the puddles last.

## The Check

- One still is taken at night with a lamp in view and one by day under a gray sky, since the streaks rule the first and the darkening the second.
- A puddle's mirror draws part of the scene a second time, so it is measured in the game and is a graphics setting ([Frame Budget](frame-budget.md)).

## Sources

- [Making Wet Environments](https://www.fxguide.com/?p=43362), fxguide, on a study of wet streets for games: darker, shinier, puddles in the low spots, rings by the strength of the rain, and long highlights at night.

## Related

- [Ground Is Built In Layers](ground-is-built-in-layers.md)
- [Water Is Built In Layers](water-is-built-in-layers.md)
- [Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md)
