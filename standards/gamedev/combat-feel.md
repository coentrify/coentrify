# Combat Feel

Close combat feels crisp and fair through cancels that answer the player's next press, hits that land with weight, and a crowd that takes turns.

Relevant for: a game with close combat.

## Why

An attack that must play out before the next press counts feels laggy, a hit that does not stop for a beat feels weightless, and a crowd that strikes all at once feels unfair.

## Cancels

- A cancel ends an attack's animation early by starting another, and it largely decides whether combat feels laggy or crisp and responsive.
- A partial cancel works in set windows alone, most often any time before the hit's first frame, or any time after its last.
- A complete cancel works at any time in the animation.
- A buffered cancel stores the press and runs it as the window opens, and a press stored that way can still be replaced before it runs, for the most responsive feel.
- An instant cancel runs the press on the frame it arrives in the window, so the player can delay the timing.
- A guard that cancels an attack opens a hole in the enemy's own attack.

## The Hit

- A hit lands with a hold and an impact frame ([Hitstop And Impact Frame](game-design-patterns.md#hitstop-and-impact-frame)), a nudge of the screen ([Juice](game-design-patterns.md#juice)), a flash on the target, and a reaction matched to the blow's weight and side.
- An attack's hitbox stands apart from the target's hurtbox, so offense and defense are tuned apart, and one swing lands once on each target ([Invincibility Frames](game-design-patterns.md#invincibility-frames)).
- A swing turns toward the nearest enemy in the direction the stick points, within a narrow cone, so a blow aimed near an enemy meets it.

## The Crowd

- Only a few enemies attack at once, each taking a turn, so a crowd reads as a threat and never as a wall of hits.
- An enemy off screen holds its attack ([Hidden Mercy](game-design-patterns.md#hidden-mercy)).

## How To Apply

- The cancel windows, the cone of a swing's turn and the number of enemies attacking at once are tuned by playtest.
- The cancels are Eric Williams's account of God of War's, and the rest is common practice in action games.

## Related

- [Game Design Patterns](game-design-patterns.md)
- [Aim Feel](aim-feel.md)
- [Jump Feel](jump-feel.md)
