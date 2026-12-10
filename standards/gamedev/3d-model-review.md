# 3D Model Review

The sweeps a 3D model passes past its stand-in stage, a rigged model's skeleton first, run by its builder before the report and again in review. A project's visual checklist points here, beside 2D Visual Design, so a ticket's Visual Quality only adds what is its own ([Ticket Template](../tickets-workflow/ticket-template.md)).

## Why

A model's finish lives in its joints, its round parts and its small parts, which no feature list names. A review that follows the criteria finds only what the criteria name.

## The Views

- The model is captured from its four sides, its four three quarters and above, with a close-up of each joint and of each part taken from a reference.
- A rigged model is also captured as its bare skeleton, at rest and at each bend.
- A deforming joint is captured at rest, at 90 degrees and at its deepest bend, from the outside, the inside, the front and the side, each capture beside a reference photo at the same view and scale, on every body variant.
- A pose the game never reaches is reviewed in the modeling tool.
- The views are saved outside the docs, at a path the builder's report names, since the docs hold only the captures the model's page names ([Asset List Template: Models](asset-list-template-models.md)).
- The views are taken in the test world, with the game's camera, light and style ([Asset Layers](asset-layers.md#the-test-world)).

## The Sweeps

- The skeleton, for a rigged model, before the skin: each joint's place, each bone's length and each joint's axes and range, beside a reference image of the real bones.
- The skin is shaped and reviewed only over a skeleton that passed, since no change to the skin removes a joint in the wrong place.
- The joint loops, for a rigged model: the count and spacing of the loops at each deforming joint, never the silhouette alone ([Rigging For Animation](rigging-for-animation.md#the-skinning)).
- The parts: each part of the part tree is found in a view, and set beside its original reference where it has one ([Design By Decomposition](../behavior/design-by-decomposition.md)).
- The joints: no gap, step, ledge, overlap or clipping where two parts meet, checked from two views at least, and from the angles the player sees.
- A part laid on a face, such as a chevron on a sign, stands a small offset off that face or is cut into it, never in the same plane.
- The round parts: round and unstretched in a view square to their own surface, with no facet showing at the viewing distance.
- The small parts: their reference's shape, never a box standing in.
- The faces: no two faces fighting at one depth, in any light.
- A change to a shared model diffs every existing shape key against the committed one, matching points by position, never by index, since an export can reorder points.
- Where builders change one model at once, each diffs against a build of the working tree with only its own change taken back, so the diff holds that builder's change alone ([Parallel Agents](../tooling/parallel-agents.md)).
- Every model build runs the Planes Audit and stops on two faces in one plane, since an eye misses a face hidden in a close-up or flush behind another part ([Planes Audit](../../tools/specs/planes-audit.md)).

## How To Apply

- The builder runs the sweeps before it reports, and a review subagent runs them again, so the conductor's time and context stay on the director's line. The conductor itself reviews the captures the Done part shows the director ([Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).
- A stand-in stays rough, so the sweeps hold for a model past its stand-in stage ([Asset Layers: Parts And Stand-Ins](asset-layers-parts-and-stand-ins.md#a-stand-in)).
- The ticket's Done part shows a close-up of each joint that changed.

## Related

- [2D Visual Design](2d-visual-design.md)
- [Asset Layers](asset-layers.md)
- [Design By Decomposition](../behavior/design-by-decomposition.md)
- [Rigging For Animation](rigging-for-animation.md)
- [Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)
