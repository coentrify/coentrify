# 3D Model Review

The sweeps a 3D model passes past its stand-in stage, a rigged model's skeleton first, run by its builder before the report and again in review. A project's visual checklist points here, beside 2D Visual Design, so a ticket's Visual Quality only adds what is its own ([Ticket Template](../tickets-workflow/ticket-template.md)).

## Why

A model's finish lives in its joints, its round parts and its small parts, which no feature list names. A review that follows the criteria finds only what the criteria name.

## The Views

- The model is captured from its four sides, its four three quarters and above, with a close-up of each joint and of each part taken from a reference.
- A rigged model has views of its own ([3D Model Review: Rigged Models](3d-model-review-rigged-models.md)).
- The views are saved outside the docs, at a path the builder's report names, since the docs hold only the captures the model's page names ([Asset List Template: Models](asset-list-template-models.md)).
- The views are taken in the test world, with the game's camera, light and style ([Asset Layers](asset-layers.md#the-test-world)).

## The Sweeps

- A rigged model passes the sweeps of its skeleton and its skin first ([3D Model Review: Rigged Models](3d-model-review-rigged-models.md)).
- The outline: in plain black on white, at the distance the player meets the model, it says what the model is ([A Model Is Known By Its Outline](a-model-is-known-by-its-outline.md)).
- The parts: each part of the part tree is found in a view, and set beside its original reference where it has one ([Design By Decomposition](../behavior/design-by-decomposition.md)).
- The joints: no gap, step, ledge, overlap or clipping where two parts meet, checked from two views at least, and from the angles the player sees.
- A seam the model's page names is no such gap. The sweep finds each one there, even in width and dark inside ([Model Surfaces](model-surfaces.md#the-seams-between-parts)).
- A part laid on a face, such as a chevron on a sign, stands a small offset off that face or is cut into it, never in the same plane.
- The round parts: round and unstretched in a view square to their own surface, with no facet showing at the viewing distance.
- The soft parts, such as a full bag: curved, with no flat face or hard edge, unless the style facets everything.
- The small parts: their reference's shape, never a box standing in.
- The faces: no two faces fighting at one depth, in any light.
- The checks a build runs by code, the diff of a shared model and the Planes Audit, are in [3D Model Review: Build Checks](3d-model-review-build-checks.md).

## How To Apply

- The builder runs the sweeps before it reports, and a review subagent runs them again, so the conductor's time and context stay on the director's line. The conductor itself reviews the captures the Done part shows the director ([Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).
- A stand-in stays rough, so the sweeps hold for a model past its stand-in stage ([Asset Layers: Parts And Stand-Ins](asset-layers-parts-and-stand-ins.md#a-stand-in)).
- The ticket's Done part shows a close-up of each joint that changed.

## Related

- [A Model Is Measured Against Its Reference](a-model-is-measured-against-its-reference.md)
- [3D Model Review: Build Checks](3d-model-review-build-checks.md)
- [3D Model Review: Rigged Models](3d-model-review-rigged-models.md)
- [2D Visual Design](2d-visual-design.md)
- [Asset Layers](asset-layers.md)
- [Design By Decomposition](../behavior/design-by-decomposition.md)
- [A Detail Is Shape, A Map Or A Decal](a-detail-is-shape-a-map-or-a-decal.md)
- [Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)
