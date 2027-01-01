# A Decal Shows What Happened

Relevant for: a 3D game.

A mark laid over a surface, such as a poster, a stain, a crack or a tire mark, is a decal: an asset of its own that shows what happened in that spot.

## Why

A wall with one texture is the same wall everywhere. A mark painted into the texture then stands on every copy, and a texture made for each wall costs memory for one stain.

## A Mark Has A Cause

- Each mark lies where its cause is: a stain under a leaking pipe, soot above a fire, tire marks where cars brake, a poster where people wait.
- A mark is thick at its cause and thins out from there.
- Play leaves marks too, such as a scorch after an explosion, so a place shows the fight that was there.
- A mark made only to point the way is paint ([No Yellow Paint](game-design-laws-guidance.md#no-yellow-paint)).

## How A Mark Sits

- A decal changes more than the color: a puddle is dark and smooth, a crack is deep, paper is dull.
- A decal is thrown onto whatever lies in its box. The box is thin, so the mark never reaches the room behind the wall.
- A mark fades out on a face that turns away from it, where it would smear.
- Whoever walks through the box stays clean: a decal leaves out everything that moves.
- A mark on a thing that moves belongs to that thing, and moves with it.
- Some engines draw no decal on a see-through surface, such as glass or water. A mark there is a thin face of its own.
- A handful of marks is turned, sized and mixed, so no two alike stand in one view. Letters are never mirrored.

## What A Mark Costs

- A decal costs by how much of the screen it covers. Many small ones are cheaper than a few that fill the view.
- A mark fades out at the distance where nobody misses it.
- Marks made in play have a limit and a stated life ([A World Remembers](a-world-remembers.md#what-is-kept)). The oldest one out of view goes first, and a mark the story needs stays.

## The Check

- The place is captured with its marks and without them. Somebody who does not know the game says what happened there.
- A character walks over each mark and along it, and the camera looks at it from a flat angle.
- Too much looks like one large stain. The marks that say nothing go first.

Rests on: [Presence](../psychology/presence.md).

## Sources

- [What Happened Here? Environmental Storytelling](https://slidetodoc.com/level-design-workshop-what-happened-here-environmental-storytelling/), Smith and Worch, GDC 2010, on decals that tell the history of a fight.
- [Using Decals](https://docs.godotengine.org/en/stable/tutorials/3d/using_decals.html), Godot, on cost by the screen covered and on faces that turn away.
- [Decals](https://docs.unity.com/en-us/engine/6000.0/manual/visual-effects/decals/renderer-feature-decal/decal), Unity, on what a decal can change, and on none on a transparent surface.

## Related

- [A Detail Is Shape, A Map Or A Decal](a-detail-is-shape-a-map-or-a-decal.md)
- [Clutter Tells Who Was There](clutter-tells-who-was-there.md)
- [Ground Is Built In Layers](ground-is-built-in-layers.md)
- [Model Surfaces](model-surfaces.md)
