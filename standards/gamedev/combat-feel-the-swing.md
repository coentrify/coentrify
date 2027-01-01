# Combat Feel: The Swing

The player's own attack has a wind-up, a moment that hurts and a recovery, each with a length of its own. What happens to the target is in [Combat Feel: The Hit](combat-feel-the-hit.md).

Relevant for: a game with close combat.

## Why

An attack that hurts through its whole movement hits what the blade never reached, and one that snaps back to rest weighs nothing.

## The Three Parts

- The wind-up moves the body and the weapon back first, shortly for a quick attack and longer for a heavy one.
- The wind-up begins on the press, so even a slow attack answers at once.
- The attack hurts during its middle part alone (active frames). The hitbox opens there and closes there.
- In the recovery the weapon passes through the point of contact, and the body follows and settles before it rests.
- An attack of 20 frames at 60 a second starts from 7 of wind-up, 4 that hurt and 9 of recovery, before its playtest. Where the director names a game whose combat feels right, its three lengths are counted from a recording instead ([Design By Decomposition](../behavior/design-by-decomposition.md#references)).
- A swing turns toward the nearest enemy in the direction the stick points, within a narrow cone (melee magnetism), so a blow aimed near an enemy meets it.
- Weight comes from the pose, the follow-through and the hit. An attack is never made slow only to seem heavy.
- The three lengths stand as data, and the animation, the hitbox, the effect and the sound all read them ([Visual Effects](visual-effects.md#the-timing)).

## The Picture Tells The Truth

- A swing draws a trail along the real path of the blade, so a fast swing reads as a path and never as a jump between two poses. The older part of the trail is thinner and fainter.
- The trail shows the reach the attack has. A wide arc over a small hitbox promises a hit that never comes.
- A blade that visibly touches an enemy hits it, by a margin of a hand's width at most.
- An enemy's reach is never longer than it looks.

## The Sound

- The swing sounds as the blade starts to move, whether it hits or misses.
- The contact sounds on contact alone, by what was struck, such as wood or armor.
- A heavy blow adds a short low note under the contact.
- A miss is the swing alone, so the ear knows it too.

## A Chain Of Blows

- The first blow, the ones that follow and the finishing one each have a motion of their own, and the answer grows from one to the next.
- The first blow is good by itself, since the player makes it most often.
- The chain starts over once the time to go on has run out.
- What a chain can bring the player is in [Combo](game-design-patterns-skill.md#combo).

## The Check

- A test steps each attack frame by frame, and fails on a hitbox that is open outside its part, or that reaches past the trail.

Rests on: [Response Time Limits](../psychology/response-time-limits.md), [Perceived Causality](../psychology/perceived-causality.md), [Juiciness](../psychology/juiciness.md).

## Related

- [Combat Feel](combat-feel.md)
- [Combat Feel: The Receiving End](combat-feel-the-receiving-end.md)
- [Animating In Passes](animating-in-passes.md)
- [Measure Sound, Never Guess](measure-sound-never-guess.md)
