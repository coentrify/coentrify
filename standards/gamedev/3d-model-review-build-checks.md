# 3D Model Review: Build Checks

The checks a model build runs by code, beside the sweeps an eye runs in [3D Model Review](3d-model-review.md).

## Why

A diff and an audit find what an eye misses in a capture: a point that moved unasked, and a face hidden behind another.

## A Shared Model

- A change to a shared model diffs every existing shape key against the committed one, matching points by position, never by index, since an export can reorder points.
- Where builders change one model at once, each diffs against a build of the working tree with only its own change taken back, so the diff holds that builder's change alone ([Parallel Agents](../tooling/parallel-agents.md)).

## The Planes Audit

- Every model build runs the Planes Audit and stops on two faces in one plane, since an eye misses a face hidden in a close-up or flush behind another part ([Planes Audit](../../tools/specs/planes-audit.md)).

## Related

- [3D Model Review](3d-model-review.md)
- [Parallel Agents](../tooling/parallel-agents.md)
- [Planes Audit](../../tools/specs/planes-audit.md)
