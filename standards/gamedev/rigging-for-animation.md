# Rigging For Animation

How a character's skeleton, skinning and corrective shapes are built, so its joints keep their volume in a real-time engine.

## Why

A real-time engine skins linearly, which shrinks a bent joint and collapses a twist. A rig built for that holds its shape in every pose, and a rig tuned by trial moves its faults around.

## The Skeleton

- A limb's roll spreads along its length: the forearm gets two twist bones, at about half and all of the hand's roll, and the upper arm one, taking its swing and half its roll.
- Neighboring skin loops then never differ by more than about half the roll, and the wrist only bends.
- The skeleton passes its own sweep before the skin is shaped ([3D Model Review](3d-model-review.md#the-sweeps)).

## The Skinning

- Each deforming joint has three loops across it, close together, and a support loop on each side, with the weights blended across them: at a hinge, narrow on the inside of the bend and wide on the outside, the way the corrective's target creases in front and turns like a pipe behind.
- A build step that reasons about skinning, such as a corrective or a collision check, uses the exporter's own limit: the four strongest influences, normalized.
- Every bone group that counts as part of a limb, twist bones included, is named in the limb's filters, so measures and masks keep seeing it.
- Every check that poses a body against props reads the body variants from one shared list, so a new variant, such as a new morph, is covered by every such check at once.
- A body shape that widens a limb also moves the limb's rest pose, such as an arm hanging farther out, the way character creators adjust joints per morph.
- A collision check of held props runs at each body shape's extreme.

## Corrective Shapes

- A hinge joint, such as an elbow or a knee, and a ball joint, such as a shoulder or a hip, carry corrective shapes.
- A corrective is stored in the rest pose and blended in each frame by the joint's angle, with in-between shapes at about 45 degrees, 90 degrees and the deepest bend.
- A corrective is computed, never sculpted by trial: the skeleton is posed, the target skin defined, and each point mapped back through the skinning its weights blend. A project's process page holds the method ([Asset List Template](asset-list-template.md#the-process)).
- At a hinge, the target skin behind the joint turns round it like a bending pipe, the turn spread evenly over about one joint radius on each side. In front, the two segments keep their shapes and meet at the bisecting plane in a softly rounded crease.
- At a ball joint, the target is the posed skin smoothed against its rest detail, faded out away from the joint.
- A corrective or combination shape is created empty, from the rest and never from the current mix, so it carries no shape shown while it is made, and the build refuses a creation call that does not say so.
- The build checks that every corrective and combination shape moves no point outside its joint's reach, the radius or the weights it was made within, and names the shape that does.
- A corrective ships with its driver, the angle it is made at, written in one place that the build and the runtime both read.
- A combination shape for a body variant is driven by the product of the two weights it combines.
- Where the engine's budget prefers bones to shapes, corrective helper bones carry the same targets.

## Related

- [Rigging For Animation: Inverse Kinematics](rigging-for-animation-inverse-kinematics.md)
- [Rigging For Animation: Runtime Checks](rigging-for-animation-runtime-checks.md)
- [3D Model Review](3d-model-review.md)
- [Modeling Character Features](modeling-character-features.md)
- [Asset Layers](asset-layers.md)
- [Design By Decomposition](../behavior/design-by-decomposition.md)
