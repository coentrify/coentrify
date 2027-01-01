# Rigging For Animation

How a character's skeleton, skinning and corrective shapes are built, so its joints keep their volume in a real-time engine.

## Why

A real-time engine skins linearly (linear blend skinning), which shrinks a bent joint and collapses a twist (the candy-wrapper effect). A rig built for that holds its shape in every pose, and a rig tuned by trial moves its faults around.

## The Skeleton

- A limb's roll spreads along its length: the forearm gets two twist bones, at about half and all of the hand's roll, and the upper arm one, taking its swing and half its roll.
- Neighboring skin loops then never differ by more than about half the roll, and the wrist only bends.
- The skeleton passes its own sweep before the skin is shaped ([3D Model Review: Rigged Models](3d-model-review-rigged-models.md#the-sweeps)).

## The Skinning

- Each deforming joint has three loops across it, close together, and a support loop on each side, with the weights blended across them: at a hinge, narrow on the inside of the bend and wide on the outside, the way the corrective's target creases in front and turns like a pipe behind.
- A build step that reasons about skinning, such as a corrective or a collision check, uses the exporter's own influence limit: the four strongest influences, normalized.
- Every bone group that counts as part of a limb, twist bones included, is named in the limb's filters, so measures and masks keep seeing it.
- Every check that poses a body against props reads the body variants from one shared list, so a new variant, such as a new morph, is covered by every such check at once.
- A body shape that widens a limb also moves the limb's rest pose, such as an arm hanging farther out, the way character creators adjust joints per morph.
- A collision check of held props runs at each body shape's extreme.

## Corrective Shapes

A hinge joint and a ball joint carry computed corrective shapes ([Rigging For Animation: Corrective Shapes](rigging-for-animation-corrective-shapes.md)).

## Related

- [Animating In Passes](animating-in-passes.md)
- [Rigging For Animation: Corrective Shapes](rigging-for-animation-corrective-shapes.md)
- [Rigging For Animation: Inverse Kinematics](rigging-for-animation-inverse-kinematics.md)
- [Rigging For Animation: Runtime Checks](rigging-for-animation-runtime-checks.md)
- [3D Model Review](3d-model-review.md)
- [Modeling Character Features](modeling-character-features.md)
- [Asset Layers](asset-layers.md)
- [Design By Decomposition](../behavior/design-by-decomposition.md)
