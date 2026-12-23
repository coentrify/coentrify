# Rigging For Animation: Inverse Kinematics

How a rig solves a limb toward a goal, such as a hand to a handle or a foot to the ground, so the limb never snaps or flips. The rig itself is built by [Rigging For Animation](rigging-for-animation.md).

## Why

A solver fails at a few poses alone, such as a limb stretched straight, and a flipped elbow passes every still capture taken away from those poses.

## The Solve

- A two-bone limb is solved in closed form, by the law of cosines, never by an iterative solver that can stop short.
- The reach is clamped to a little short of the limb's full length and a little over its shortest fold, so the solve never lands on a straight or a folded limb, where the bend's direction is lost.
- The pole, the direction the elbow or the knee points, is projected square to the reach, with a fixed fallback for a pole that lies along the reach.
- A twist from the goal, such as the palm's facing, spreads up the limb's twist bones and is clamped to the joint's range ([Rigging For Animation](rigging-for-animation.md#the-skeleton)).

## The Motion

- Smoothing runs on the goals, the target, the pole and the twist, never on the solved bones, so the solved chain stays joined.
- Smoothing steps at a fixed substep, so a motion looks the same at any frame rate.
- A hand that holds a thing is solved together with it ([A Thing Stays In The Hand](a-thing-stays-in-the-hand.md)).

## The Check

- A test sweeps the goal through the limb's reach, the edges and a pole along the reach included, and fails on a joint that turns more than a set angle between two neighboring goals.

## Related

- [Rigging For Animation](rigging-for-animation.md)
- [Rigging For Animation: Runtime Checks](rigging-for-animation-runtime-checks.md)
- [Fast By Design](fast-by-design.md)
