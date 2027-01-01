# Depth Cues

How a scene shows its depth and the size of what stands in it: parallax while the camera moves, atmospheric perspective in a still, the two used together, in a 2D scene of layers and in a 3D world, and a known size beside whatever has to look large.

## Why

Parallax shows depth only in motion, so a scene built on parallax alone goes flat in a screenshot and whenever the camera rests. Atmospheric perspective shows depth in a still frame, and keeps a far thing far without a move.

## Parallax

- Parallax shows depth as the camera moves: a nearer plane crosses the screen faster than a farther one.
- Each layer of a 2D scene has one distance, which sets both its scroll speed and its scale, so the two never disagree.
- The gameplay layer moves with the camera, a farther layer slower the further it stands, and the sky stands still or nearly so.
- A layer in front of the gameplay layer moves faster than the camera and stays sparse, so it never hides the player or a threat.

## Atmospheric Perspective

- Atmospheric perspective shows depth in a still: with distance, a thing loses contrast and saturation and shifts toward the color of the air, the sky's by day.
- One curve of distance sets the shift for the whole scene, as a tint per layer in 2D and as fog in 3D, so two things at one distance share their haze.
- Haze takes the color of the sky right behind it, warmer toward the sun. Gray haze under a blue sky looks like a dirty window.
- Haze lies thick in a valley and thin on a peak, so the ground falls away and the heights stand free.
- The darkest darks and the lightest lights belong to the nearest plane.
- A far landmark keeps its silhouette, since the haze takes its detail first.

## Size

- Nothing looks large by itself. Something whose size everybody knows stands beside it, such as a person, a door, a car or a bird.
- A camera low to the ground looks up at a large thing, and a little haze takes its top.
- A large thing moves slowly. The time a move takes grows with the square root of the size, so a giant nine times as tall as a person takes about three times as long for a step.
- What the camera's height and its focus do to the size is in [Size Is Shown By The Camera](size-is-shown-by-the-camera.md).

## The Check

- A still of the scene, with its color taken out, shows its planes apart by value alone.
- Somebody who does not know the scene says how tall its largest thing is, from a still.
- A capture of the camera's move shows each layer at its own speed, the nearer faster.

## Related

- [2D Visual Design](2d-visual-design.md)
- [Levels Of Detail](levels-of-detail.md)
- [What Makes A Scene Look Fake](what-makes-a-scene-look-fake.md)
- [Captures And Reels](captures-and-reels.md)
