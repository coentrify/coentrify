# Levels Of Detail

How a 3D asset steps down in detail with distance, so a far object costs less and still reads as itself.

## Why

A far object drawn at full detail costs frames for nothing, and a lower level that changes its outline or its look pops as the camera moves.

## The Chain

- The asset at full detail is the source of every lower level, which is made from it and never edited apart.
- Each lower level keeps the asset's silhouette at the distance it switches in.
- Small parts and inner parts drop first, the outline last.
- Every level keeps the same material slots and the attributes the shader reads, so the look holds across a switch.

## The Check

- Each level is captured at its switch distance beside the level before it, from the camera the player has.
- A switch that pops is moved further out, or the level is rebuilt.
- The triangles of each level are checked by code against the budget of its tier ([3D Model Review: Build Checks](3d-model-review-build-checks.md#the-mesh-audit)).

## Related

- [Fast By Design](fast-by-design.md)
- [3D Model Review: Build Checks](3d-model-review-build-checks.md)
- [Asset List Template](asset-list-template.md)
