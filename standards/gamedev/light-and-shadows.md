# Light And Shadows

How a scene's lights are set up so their shadows draw a clean, still edge, and how a shadow is judged apart from what it falls on.

## Why

A shadow edge that steps or swims reads as a fault in the whole picture, and a flicker blamed on the shadows sends the fix to the wrong place.

## The Setup

- A soft light, one with an angular size above zero, is drawn only where its penumbra a few meters from the camera spans several texels of the nearest shadow cascade, since a narrower penumbra shows the map's stair steps under any filter.
- A soft light is drawn only under a high soft-shadow filter, since a low filter steps its edge.
- A sharp light, an angular size of zero, under a high filter stands in where a soft light's penumbra up close is too narrow.
- The cascades scale with the camera's distance to the player. At human scale with a third-person camera, the nearest shadow cascade reaches about 6 meters, and the next one ends around 24 meters, so the edges near the camera keep their resolution.
- A nearest cascade of 10 meters or more steps and wobbles within a few meters of the camera.
- A shadow-casting light moves in rare small steps, never a little every frame, since every move redraws the shadow maps and makes them swim (shadow swimming).
- A project's graphics settings check can refuse a soft light under a low filter or with a penumbra too narrow up close, and a nearest cascade past its depth.

## The Exposure

- A gray card of 18 percent stands in the main light of each place, and code reads how bright it comes out on screen. The number is about the same in every place, and a place meant to be darker or brighter says by how much.
- The share of light left in the shade is a number too, and stands beside it.
- A surface that burns out gets less light or less exposure, never a darker base color, which would make it wrong in every other light.

## The Judging

- A shadow edge is judged up close, 2 to 5 meters from the camera at human scale, where a player looks most, and on a crop 10 to 20 meters out, each enlarged four times with no smoothing.
- A project's check traces a straight wall's shadow edge up close on each graphics setting, and fails on a stair step past about 1 pixel.
- Flicker is judged on a clip of a walk and a turn with the light still, drawn once with shadows and once without ([Antialiasing](antialiasing.md)).
- Only the flicker beyond the difference between the two clips is blamed on the shadows.

## Related

- [Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md)
- [The Look Of A Scene](the-look-of-a-scene.md)
- [Antialiasing](antialiasing.md)
- [Captures And Reels](captures-and-reels.md)
- [Frame Budget](frame-budget.md)
