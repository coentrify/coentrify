# Rigging For Animation: Runtime Checks

How a check in the engine reads a skinned mesh, so it measures the pose the player sees. The rig itself is built by [Rigging For Animation](rigging-for-animation.md).

## Why

An engine answers a check from the wrong moment, at the wrong scale or on the wrong bones without an error, so the check passes on a pose no player sees.

## The Pose

- A skinning check poses the meshes after the skeleton's modifiers run, such as on Godot's `skeleton_updated`, never from bone poses read outside the update, which hold the pose before the modifiers.
- A check poses the vertices itself from the bone poses, since a mesh baked from the current pose can fail in a headless run for a skin made at runtime.

## The Scale

- A check's triangle and ray tests on a mesh with millimeter-scale detail run in millimeters, apart from the game's own physics, which stays in meters, since an engine's tests miss triangles under about a millimeter when measured in meters.

## The Binding

- A model loaded at runtime binds its skin to the body's skeleton by bone name, never by index, since two exports can order the bones differently.

## Related

- [Rigging For Animation](rigging-for-animation.md)
- [3D Model Review: Build Checks](3d-model-review-build-checks.md)
