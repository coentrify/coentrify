# The View In First Person

Relevant for: a game seen through the character's eyes.

The view moves by the player's hand. What the player holds rides with the view, stands still when the player does, and never touches the lens or a wall.

## Why

The hands are in the picture for the whole game, close to the eye, so a jolt of a few millimeters is seen every time. A view that moves by itself turns the stomach of some players, who stop and seldom say why.

## The View Itself

- The view moves by the player's hand. What the game adds, such as a bob, a sway, a dip on landing or a shake, stays small and can be turned off, since a view that moves by itself makes people sick.
- The field of view is a setting.

## The Held Thing

- A held thing hangs from the camera, with every sway and bob the camera has, and adds only a little of its own.
- The thing stands still in the view while the player stands still, apart from a slow breath.
- The thing goes from one pose to another by an ease, a change of state in the middle of a move included.
- The hand holds the thing as in any other view ([A Thing Stays In The Hand](a-thing-stays-in-the-hand.md)).

## Clear Of The Lens

- No part of the thing or the arm comes nearer to the camera than its near plane, in any pose, at any field of view and in any shape of window.
- The thing never pokes into a wall the player stands against: it is drawn with a depth of its own, or pulled back.
- An arm never ends in view, in the widest window the game allows.
- Smoke, sparks and flashes close to the lens are held to a share of the picture, so the player always sees what they aim at.

## When It Jitters

- The camera, the body and the world are measured apart, frame by frame, before anything is smoothed ([Find The Cause Before Tuning](../behavior/find-the-cause-before-tuning.md)).

## The Check

- Code measures the held thing against the camera through standing, walking, turning, running and landing, and fails on a jump between two frames that no input caused.
- The poses are captured in a narrow, a wide and a very wide window.

Rests on: [Motion Sickness](../psychology/motion-sickness.md).

## Related

- [Aim Feel](aim-feel.md)
- [Smooth At Any Frame Rate](game-design-laws-quality.md#smooth-at-any-frame-rate)
- [Visual Effects](visual-effects.md)
