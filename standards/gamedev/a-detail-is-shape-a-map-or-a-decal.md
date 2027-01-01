# A Detail Is Shape, A Map Or A Decal

Relevant for: a 3D game.

Each detail of a 3D asset is given its place before it is made: in the shape, in a normal map, in the material or in a decal. What the player will see of the detail decides.

## Why

A normal map changes how light falls on a flat face, and nothing else. A handle drawn in one is gone from the side, and a screw modeled in full on a hundred doors costs frames for what nobody sees.

## Where It Goes

| The detail | Its place | Made in the wrong place |
| --- | --- | --- |
| changes the outline, throws a shadow, opens, or is as deep as a finger | the shape | it vanishes at the edge, and up close it is a sticker |
| is shallow, lies inside the outline and is the same on every copy, such as grain, stitches, pores or a thin groove | a normal map | hundreds of triangles in one pixel, which flicker |
| covers the whole surface and follows a rule, such as dust on flat tops | the material ([Model Surfaces](model-surfaces.md#the-wear)) | every copy wears the same stain |
| happened in one spot, such as a crack, a poster or a tire mark | a decal ([A Decal Shows What Happened](a-decal-shows-what-happened.md)) | a texture of its own for each wall |

- A detail the player comes close to moves toward the shape, and one seen from afar alone moves away from it.
- A flat style may use no normal map at all, and makes its details as shape or leaves them out.

## The Normal Map

- The map comes after the shape is accepted, since no map saves a shape that is wrong.
- The color map carries no painted light beside a normal map, or each groove is lit twice.
- Engines read one channel of the map in two opposite ways (the green channel, in OpenGL and in DirectX). Read the wrong way, a bump becomes a dent.
- The strength is set in the game's light. Too much of it turns skin into orange peel and a wall into hammered tin.

## The Check

- The asset turns slowly before a plain bright background, lit from one side. What should stand out of the outline and does not goes into the shape.
- A capture from the closest distance the player reaches shows the map on and off. A map nobody can tell from its absence is left out.
- A bump everybody knows, such as a rivet, is lit from above, and the bright side is the upper one.

## Sources

- [Character Normal Maps](https://gamedeveloper.com/art/character-normal-maps), David Rosen, 2009, on detail that looks the same from the front and is missing from the outline.

## Related

- [A Model Is Known By Its Outline](a-model-is-known-by-its-outline.md)
- [Model Surfaces](model-surfaces.md)
- [3D Model Review](3d-model-review.md)
- [Frame Budget](frame-budget.md)
