# 3D Model Review: Rigged Models

The views and the sweeps of a model with a skeleton, passed before the sweeps of every model in [3D Model Review](3d-model-review.md).

## Why

A joint in the wrong place bends wrong under any skin, so the skeleton is looked at while there is no skin to hide it.

## The Views

- A rigged model is also captured as its bare skeleton, and in a weights view with one color per bone, each at rest and at each bend, the joint's angle shown.
- A deforming joint is captured at rest, at 90 degrees and at its deepest bend, from the outside, the inside, the front and the side, each capture beside a reference photo at the same view and scale, on every body variant.
- A pose the game never reaches is reviewed in the modeling tool.

## The Sweeps

- The skeleton, for a rigged model, before the skin: each joint's place, each bone's length and each joint's axes and range, beside a reference image of the real bones.
- The skin is shaped and reviewed only over a skeleton that passed, since no change to the skin removes a joint in the wrong place.
- The joint loops, for a rigged model: the count and spacing of the loops at each deforming joint, never the silhouette alone ([Rigging For Animation](rigging-for-animation.md#the-skinning)).

## Related

- [3D Model Review](3d-model-review.md)
- [Rigging For Animation](rigging-for-animation.md)
