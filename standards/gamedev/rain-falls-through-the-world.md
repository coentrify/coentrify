# Rain Falls Through The World

Relevant for: a 3D game with rain.

Rain is a part of the world. The drops lean with the wind and with the viewer's own speed, stop at the first roof, and show where there is light. What rain does to the ground is in [Ground Is Built In Layers: Wet Ground](ground-is-built-in-layers-wet-ground.md).

## Why

Rain pasted onto the screen turns with the camera, falls through ceilings and looks the same at rest and at full speed. The place stays dry.

## The Layers

| Layer | What it does | Without it |
| --- | --- | --- |
| Near streaks | fall past the viewer, few and long | rain is a pattern far away |
| Far streaks | fall in several depths, more and thinner with distance | rain is a curtain in front of the nose |
| Haze | takes the contrast from what is far | it pours through clear air |
| Splashes | show where drops land, on the ground, a roof or a shoulder | rain passes through everything |
| Spray | rises behind wheels and under gutters | water lies there and nothing moves it |
| Drops on glass | run down a window, a windshield or a visor | the viewer sits behind no glass |

## How Rain Falls

- A drop looks like a streak because it moves while the picture is taken. Drizzle falls at about 2 meters a second and is short. The large drops of a downpour fall at about 9, and are long.
- The streaks lean with the scene's one wind ([One Wind Moves Everything](one-wind-moves-everything.md)).
- A viewer who moves sees rain come from the front. At 30 kilometers an hour a large drop leans about 45 degrees, and at 100 about 70.
- The streaks stand in the world, and a turn of the head leaves them where they are.
- Under a roof no drop falls. A map of heights seen from above tells where the roofs are.
- Rain hardly shows against a bright sky, and shows well against something dark and where it catches a light.

## For The Player

- Rain and spray hide what the player has to read only where the game means them to. Spray that hides the car ahead does the same to a rival behind the player.
- Drops run down a glass the player sits behind, such as a visor. On a bare view they are a film camera's, so they are few, keep to the edge and can be turned off.
- Lightning stays within the limit for flashes ([Visual Effects](visual-effects.md#flashes)).

## The Check

- A clip stands still, walks, drives, looks up and steps under a roof.
- Stills are taken by day under a gray sky and at night beside a lamp.
- The rain is measured in a full scene on the slowest device, since see-through streaks over the whole screen cost more than their number says ([Frame Budget](frame-budget.md)).

## Sources

- [Game Environments: Rain](https://www.fxguide.com/?p=42356), fxguide, 2013, on Sébastien Lagarde's work for Remember Me: streaks from the camera's exposure, layers by distance, a map from above for the roofs.
- [Rain](https://en.wikipedia.org/wiki/Rain), Wikipedia, for the speed of small and large drops. The angles are worked out from it.
- [Visual Tricks That Make AI Games Look Real](https://x.com/ericdjav/status/2138976034402062694), on rain that tilts with speed, and on spray.

## Related

- [What Drifts In The Air](what-drifts-in-the-air.md)
- [Water Is Built In Layers](water-is-built-in-layers.md)
- [Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md)
- [Driving Feel](driving-feel.md)
