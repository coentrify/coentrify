# The Surroundings Light The Scene

Relevant for: a 3D game.

What stands around a thing lights it too: the sky from above, and the floor and the walls by the light they throw back. Each place takes that light from itself.

## Why

One gray value all around lifts every shade alike. A figure then looks pasted in, on grass as on snow.

## The Sky

- The sky the player sees is the sky that lights, so the backdrop, the shade and the reflections agree. A picture of a real sky that holds its true brightness does all three (HDRI).
- The sun stays a light of its own, where the picture has its sun. The picture's sun is taken out or kept weak.
- In many pictures the sun is cut off at plain white (clipping), and the day comes out dull. Made much darker, a cut sun turns gray, and a whole one shows its disc.
- A picture is one hour. A game with a whole day draws its sky, or blends pictures.
- A shiny thing shows what is in the picture, such as a parked car in a knight's helmet.
- A room has surroundings of its own. The sky reaches it through its windows alone, and what shines in it reflects the room (reflection probe).

## The Light Thrown Back

Light that hits a floor or a wall goes on in the color it found there: a red carpet warms the foot of the wall, and a white ceiling brightens a room. A game gets there in one of four ways.

| The way | Fits | Its price |
| --- | --- | --- |
| baked into the surfaces, and into points in the air for what moves (lightmaps, light probes) | a place that stays as it was built | long to bake, and a wall that falls leaves its old light behind |
| worked out as the game runs (real-time global illumination) | a place that is built, broken or generated in play | frame time, and light that leaks through thin walls |
| a weak lamp without a shadow, placed where the light lands | one spot that matters, or a slow device | moved by hand whenever the spot changes |
| one color from above and one from below (hemisphere light) | a flat style, or an open field | knows no wall |

- The way is picked once for the game, by the oldest device it targets, and stands in the workspace docs.

## The Check

- A white ball and a mirror ball stand in each place. The white one is lit in a different color from above, from below and from the side of the nearest wall. The mirror shows this place.
- A figure walks from the sun into a room and back. One that glows in the dark takes no light from the place.
- The lights from the surroundings are switched off and on in one still. Too much leaves every form flat ([Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md)).

## Sources

- [Illustrative Rendering In Team Fortress 2](https://www.cs.princeton.edu/courses/archive/fall07/cos597B/papers/mitchell-team-fortress.pdf), Mitchell, Francke and Eng, 2007, on bounced light that grounds a figure in its world.
- [Diffuse Irradiance](https://learnopengl.com/PBR/IBL/Diffuse-irradiance), LearnOpenGL, on the surroundings as one big light, and on a room that needs its own.
- [What Is Clipping?](https://blog.polyhaven.com/what-is-clipping/), Poly Haven, on a sun cut off, and how to find one.
- [Introduction To Global Illumination](https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/introduction_to_global_illumination.html), Godot, on the ways compared, with their leaks.

## Related

- [Light And Shadows](light-and-shadows.md)
- [Materials Are Proven First](materials-are-proven-first.md#metal)
- [The Look Of A Scene](the-look-of-a-scene.md)
- [Frame Budget](frame-budget.md)
