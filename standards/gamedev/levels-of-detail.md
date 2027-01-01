# Levels Of Detail

How a 3D asset steps down in detail with distance, so a far object costs less and still reads as itself.

## Why

A far object drawn at full detail costs frames for nothing, and a lower level that changes its outline or its look pops as the camera moves.

## The Chain

- The asset at full detail is the source of every lower level, which is made from it and never edited apart.
- Each lower level keeps the asset's silhouette at the distance it switches in.
- Small parts and inner parts drop first, the outline last.
- A lower level is simplified (mesh decimation) from welded vertices under an error bound relative to the mesh's size, and its switch distance starts where that error covers about one pixel on screen (screen-space error).
- Every level keeps the same material slots and the attributes the shader reads, so the look holds across a switch.

## Scatter

Scattered copies, such as grass, rocks and trees, are culled and simplified by groups.

- The copies are grouped in cells sized to the view distance and the copies' density, such as 32 meters across, so a cell is culled whole.
- Each mesh has its own visibility range, long for a big one and short for a small one.
- A mesh keeps at most about four levels.
- Grass shrinks into the ground before its cell is dropped ([Grass Is Built In Layers: The Cost](grass-is-built-in-layers-the-cost.md#where-the-field-ends)).
- A crown stays as full as the near one while its leaves get fewer ([Trees Are Built In Layers: The Light And The Cost](trees-are-built-in-layers-the-light-and-the-cost.md#the-cost)).
- Past a set level, a mesh casts no shadow, or casts the shadow of a cheaper level (a shadow proxy).

## The Check

- Each level is captured at its switch distance beside the level before it, from the camera the player has.
- A switch that pops is moved further out, or the level is rebuilt.
- The triangles of each level are checked by code against the budget of its tier ([3D Model Review: Build Checks](3d-model-review-build-checks.md#the-mesh-audit)).

## Related

- [The Far World Is Only Drawn](the-far-world-is-only-drawn.md)
- [Scope Sets The Work](../behavior/scope-sets-the-work.md)
- [Fast By Design](fast-by-design.md)
- [3D Model Review: Build Checks](3d-model-review-build-checks.md)
- [Asset List Template](asset-list-template.md)
