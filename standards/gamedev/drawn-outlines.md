# Drawn Outlines

Relevant for: a 3D game whose style draws lines around its shapes.

How the line around a 3D shape is made, how thick it is, where it stops and which color it has, so it reads as drawn by a hand.

## Why

One thickness and one black around everything turn a face into a mask and a far figure into a blot.

## The Line

- A copy of the shape, a little larger and turned inside out, shows from behind the shape as its line (inverted hull).
- The copy grows along normals averaged over each corner. At a hard edge the shape's own normals part, and the line would break open there.
- The averaged normals are stored beside the shape's own, which still take the light. On a body that bends, they are stored where the engine turns them along with the bones, such as in the tangents.
- An inverted hull shows no line inside a shape, and none where two shapes pass through each other. A fold or a seam gets a line of its own in the texture, or one found in the finished picture by its jumps in depth and direction.

## The Thickness

- Each point of a shape carries its own thickness: heavy around a strong form, thin on hair and small parts, and none at the eyelids and the lashes.
- A stray line, such as one across a cheek or in the gap between two close parts, is set to none at its points.
- The line keeps its width on the screen as the camera moves or zooms, since its size follows the distance and the camera's angle of view.
- A figure far off gets a thinner line, or none, before the lines fill it in.

## The Color

- The color is a choice of the style, made once for the game. A darker tint of the surface a line surrounds is soft and lets the light lead. One black for everything is loud, as in a comic.
- A black line is lost in a dark place, so the style is tried in the game's darkest scene as well.

## The Check

- One body is looked at up close, at the game's usual distance and far off, each in a clip in which it moves and turns, since a line breaks or swims in motion.
- The lines are switched off and on in the same clip. A line nobody misses goes.
- The copy draws each shape a second time, so its cost is measured with a full scene ([Frame Budget](frame-budget.md)).

## Sources

- [Guilty Gear Toon Line Control Techniques](https://docswell.com/s/ASW_Academy/5LVY67-GG-Toonline-Eng), Junya C. Motomura of Arc System Works, on the copy, its normals and its thickness per point.
- [10 Tricks That Make Indie 3D Look Pro](https://x.com/Kong_Hank/status/2138581990542868943), on a line in a darker tint of its surface.

## Related

- [Game Flavors: Art Style](game-flavors-art-style.md)
- [What Matters Reads Against Its Background](what-matters-reads-against-its-background.md)
- [Model Surfaces](model-surfaces.md)
- [Antialiasing](antialiasing.md)
