# Depth Cues

How a scene shows its depth: parallax while the camera moves, and atmospheric perspective in a still, the two used together, in a 2D scene of layers and in a 3D world.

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
- The darkest darks and the lightest lights belong to the nearest plane.
- A far landmark keeps its silhouette, since the haze takes its detail first.

## The Check

- A still of the scene, with its color taken out, shows its planes apart by value alone.
- A capture of the camera's move shows each layer at its own speed, the nearer faster.

## Related

- [2D Visual Design](2d-visual-design.md)
- [Levels Of Detail](levels-of-detail.md)
- [Captures And Reels](captures-and-reels.md)
