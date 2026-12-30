# Combat Feel: The Hit

A blow that lands is held for a beat, shows where it struck and which way it went, and moves the target by its weight.

Relevant for: a game with close combat.

## Why

A hit that does not stop for a beat feels weightless, and one that looks the same from every side tells nothing.

## The Moment Of Contact

- A hit lands with a hold and an impact frame ([Hitstop And Impact Frame](game-design-patterns.md#hitstop-and-impact-frame)), a flash on the target, and a reaction matched to the blow's weight and side.
- The sound and the flash fall on the frame of contact, before the hold, since a late one loosens the link between the blow and what it did.
- Sparks fly from the point of contact, fanned out along the blow, never from the middle of the target.
- The target is squashed along the blow and stretched across it, and springs back at once. Only the picture deforms, never the hurtbox.
- An attack's hitbox stands apart from the target's hurtbox, so offense and defense are tuned apart, and one swing lands once on each target ([Invincibility Frames](game-design-patterns.md#invincibility-frames)).
- A damage number, where the tone allows numbers, pops up at the hit, hops and blinks out, so the fight never fills with text.

## The Screen

- A strong hit nudges the screen the way the blow went, and the screen eases back without swinging past ([Juice](game-design-patterns.md#juice)).
- The nudge is small enough that the enemy stays where the player looks.
- An ordinary hit leaves the screen still, so a strong one stands out.

## The Push

- The target is knocked back along the blow, easing out to a stop, the distance by the blow's weight.
- The push stops at a wall, and whether it goes over a ledge is decided on purpose.
- A light blow leaves the target within reach of the next one, and a heavy blow makes room.

## The Stagger

- A strong hit breaks off what the enemy was doing, in a pose that shows it.
- An enemy who was just staggered withstands the next stagger for a while, so a row of small hits never holds one forever.

## The Last Blow

- The blow that ends a great fight can slow time for a moment, and ease it back.
- The interface and the player's presses keep their own clock meanwhile ([Smooth At Any Frame Rate](game-design-laws-quality.md#smooth-at-any-frame-rate)).
- Slow motion stays rare. On every enemy, it marks none.

## How To Apply

- A hit starts from these values at 60 frames a second, scaled to the game's resolution, before its playtest: a hold of 5 frames, a white flash of 2, a knockback of 12 pixels easing out over 8 frames, a nudge of 3 pixels settling over 10, about 10 particles from the point of contact, and a spark of 4 frames.
- The devbox draws the hitboxes and the hurtboxes over the picture, a frame at a time, so a blow that missed shows why ([Devbox](devbox.md)).

Rests on: [Perceived Causality](../psychology/perceived-causality.md), [Juiciness](../psychology/juiciness.md).

## Related

- [Combat Feel](combat-feel.md)
- [Combat Feel: The Swing](combat-feel-the-swing.md)
- [Combat Feel: The Receiving End](combat-feel-the-receiving-end.md)
- [Visual Effects](visual-effects.md)
