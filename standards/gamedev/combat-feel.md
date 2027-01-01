# Combat Feel

Close combat feels crisp and fair through cancels that answer the player's next press, hits that land with weight and push the target back, and a crowd that takes turns.

Relevant for: a game with close combat.

## Why

An attack that must play out before the next press counts feels laggy, a hit that does not stop for a beat feels weightless, and a crowd that strikes all at once feels unfair.

## Parts

- [Combat Feel: The Swing](combat-feel-the-swing.md) - the player's own attack, from the wind-up to the rest, with its sound and its chain
- [Combat Feel: The Hit](combat-feel-the-hit.md) - what a blow that lands shows, holds and pushes
- [Combat Feel: The Receiving End](combat-feel-the-receiving-end.md) - the attacks on the player, each one shown and answerable

## Cancels

- A cancel ends an attack's animation early by starting another, and it largely decides whether combat feels laggy or crisp and responsive.
- A partial cancel works in set windows alone, most often any time before the hit's first frame, or any time after its last.
- A complete cancel works at any time in the animation.
- A buffered cancel stores the press and runs it as the window opens, and a press stored that way can still be replaced before it runs, for the most responsive feel.
- An instant cancel runs the press on the frame it arrives in the window, so the player can delay the timing.
- A guard that cancels an attack opens a hole in the enemy's own attack.
- Outside its windows an attack is committed to, so starting one is a decision.
- A stored press is dropped when the player is hit, since the moment it was meant for is gone.

## The Crowd

- Only a few enemies attack at once, each taking a turn (attack tokens), so a crowd reads as a threat and never as a wall of hits. The faster the enemies move, the fewer a player can keep track of, down to one.
- An enemy off screen holds its attack ([Hidden Mercy](game-design-patterns.md#hidden-mercy)).
- What each of the others does meanwhile is in [A Group Of Enemies Has Roles](a-group-of-enemies-has-roles.md).

## How To Apply

- The cancel windows, the cone of a swing's turn and the number of enemies attacking at once are tuned by playtest.
- The cancels are Eric Williams's account of God of War's, and the rest is common practice in action games.

Rests on: [Response Time Limits](../psychology/response-time-limits.md), [Limited Attention](../psychology/limited-attention.md).

## Related

- [A Feel Is Tuned While It Plays](a-feel-is-tuned-while-it-plays.md)
- [Visual Effects](visual-effects.md)
- [Game Design Patterns](game-design-patterns.md)
- [Aim Feel](aim-feel.md)
- [Jump Feel](jump-feel.md)
