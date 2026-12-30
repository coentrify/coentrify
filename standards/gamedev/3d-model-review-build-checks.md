# 3D Model Review: Build Checks

The checks a model build runs by code, beside the sweeps an eye runs in [3D Model Review](3d-model-review.md).

## Why

A diff and an audit find what an eye misses in a capture: a point that moved unasked, a face hidden behind another, a loose edge, and a model that looks right in the modeling tool and stands wrong in the engine.

## A Shared Model

- A change to a shared model diffs every existing shape key against the committed one, matching points by position, never by index, since an export can reorder points.
- Where builders change one model at once, each diffs against a build of the working tree with only its own change taken back, so the diff holds that builder's change alone ([Parallel Agents](../tooling/parallel-agents.md)).

## The Mesh Audit

- Every model build runs the Planes Audit and stops on two faces in one plane, since an eye misses a face hidden in a close-up or flush behind another part ([Planes Audit](../../tools/specs/planes-audit.md)).
- The build also stops on an edge or a face that is not part of a closed surface where the part should be closed, on loose or duplicate geometry, on a flipped normal, and on a transform not applied.
- The mesh is optimized in order, its index, then its vertex cache, then its overdraw where a measure shows a gain, then its vertex fetch, and the audit reports the cache miss ratio, the overfetch and the overdraw.
- A model's budget, its triangles, its texture size and its material count by its tier, is checked by code at every build ([Asset List Template](asset-list-template.md#the-blueprint)).

## The Export Round Trip

- A model build imports the file it exported into the engine, and checks it there: one known dimension at its real size, the pivot at its contact, grip or hinge point, the forward axis, the material slot count, and no black faces.
- The import is asked for each material's values as the engine holds them: its metalness, its roughness, its transparency and its shader. A value that fell back to a default fails, and the same check runs again after an update of the engine.
- A wrong scale, pivot or axis passes every capture taken in the modeling tool, so the round trip runs before the first capture in the test world.

## Related

- [3D Model Review](3d-model-review.md)
- [Levels Of Detail](levels-of-detail.md)
- [Parallel Agents](../tooling/parallel-agents.md)
- [Planes Audit](../../tools/specs/planes-audit.md)
