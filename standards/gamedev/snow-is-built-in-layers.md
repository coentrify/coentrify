# Snow Is Built In Layers

Relevant for: a 3D game with snow.

Snow is a stack of layers, each with a switch of its own and a known sign when it is missing. White paint on the ground is none of them.

## Why

"The snow looks off" names nothing an agent can fix. A list of layers turns the remark into the one layer that is missing or too strong.

## The Layers

| Layer | What it does | Without it |
| --- | --- | --- |
| Skylight | lights the shade with the color of the sky | shade is gray |
| Snowdrifts | slow rises, soft banks and hollows around trunks | the ground is a sheet of paper |
| Accumulation | piles snow on whatever faces the sky | only the floor is white |
| Deformation | presses a track under what touches the snow, with a raised rim | things float on top |
| Subsurface scattering | lets light soak in and come out nearby, so thin rims glow | snow looks like plaster or rock |
| Crystal grains | cover the surface in fine ice | the surface is smooth up close |
| Glints | flash where a crystal mirrors the sun into the camera | nothing sparkles |
| Powder | clumps and dust that fly up and settle | things land without weight |
| Snowfall | flakes, each with a size, a speed and a sway of its own | the air is empty |
| Spindrift | loose snow that streams along the ground | wind cannot be seen |
| Refill | wind and new snow wear tracks down | every track stays forever |
| Ice halo | a ring around the sun, from ice in the air | a cold sky looks like any other |

## Which Ones

- The game's style picks the layers ([The Look Of A Scene](the-look-of-a-scene.md#picked-for-the-style)). A drawn or a cozy style may want drifts, accumulation, tracks and snowfall alone.
- The shape and the light come first: drifts, accumulation, skylight and scattering. Sparkle and weather come last, since they never save a flat ground.
- Tracks and their refill are one decision, since a world that keeps every track is trampled within the hour.

## When It Looks Off

- Plain or flat: the drifts, the accumulation and the tracks.
- Rough like a rock face: too little scattering.
- Gray or off-colored shadows: the skylight.
- A sparkle that looks wrong: glints that slide with the camera, where they have to twinkle in place.
- Not snowy enough: the powder, the snowfall and the spindrift.

## The Check

- Each layer is switched off and on in one still and in one clip with a moving camera, and a layer nobody misses goes.
- The snow is seen at noon, at a low sun and at night, since the shade changes its color with the sky.

## Sources

- [Wobble FX: Snow](https://github.com/dxu/wobble-fx/tree/main/snow), a demo in Three.js with a switch per layer, its code under the MIT license. A game that copies code from it keeps the license beside the code ([License Beside The File](license-beside-the-file.md)).
- [Deformable Snow Rendering In Batman: Arkham Origins](https://www.slideshare.net/colinbb/gdc2014-deformable-snow-rendering-in-batman-arkham-origins), Barré-Brisebois, on tracks that fill in, as the demo cites it.
- [Why Snow And Ice Look Blue](https://www.gi.alaska.edu/alaska-science-forum/blue-snow-and-ice), Alaska Science Forum, as the demo cites it.

## Related

- [Snow Is Built In Layers: The Cost](snow-is-built-in-layers-the-cost.md)
- [Ground Is Built In Layers](ground-is-built-in-layers.md)
- [One Wind Moves Everything](one-wind-moves-everything.md)
- [The Look Of A Scene](the-look-of-a-scene.md)
- [Materials Are Proven First](materials-are-proven-first.md)
- [Visual Effects](visual-effects.md)
- [Water Is Built In Layers](water-is-built-in-layers.md)
