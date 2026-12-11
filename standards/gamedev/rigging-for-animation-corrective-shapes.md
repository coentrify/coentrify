# Rigging For Animation: Corrective Shapes

How a rig keeps a joint's volume as it bends, by shapes blended in by the joint's angle. The rig itself is built by [Rigging For Animation](rigging-for-animation.md).

## Why

Skinning alone collapses a bending joint, and a shape sculpted by trial fixes one pose and breaks another.

## The Shapes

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

- [Rigging For Animation](rigging-for-animation.md)
- [3D Model Review](3d-model-review.md)
