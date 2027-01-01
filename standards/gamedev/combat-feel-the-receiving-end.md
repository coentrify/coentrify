# Combat Feel: The Receiving End

A fight is fair when each attack on the player shows itself, can be answered, and says what it did. How the player's own attacks feel is in [Combat Feel](combat-feel.md).

Relevant for: a game with combat.

## Why

A hit nobody saw coming feels like a dice roll, and one that shows neither how hard it was nor where it came from teaches nothing.

## Before The Hit

- Each attack shows itself first, by a pose, a sound or a mark on the ground (telegraph), and the sign belongs to that attack alone.
- The player has a move that beats each attack, such as a step aside, a jump, a guard or a hit of their own.
- The move wins by arithmetic: the time between the sign and the hit, less the time to react, is long enough to be out of reach at the player's own speed.
- The time to react is about a quarter of a second for one sign the player waits for, with one answer. Where several signs are told apart and each has its own answer, about half a second.
- Both are averages, which every second player misses, and both grow with age. A first meeting gives more, and so does an easier setting.
- The numbers stand as data, and code holds every attack against the player's moves.
- A guard raised at the exact moment turns the blow away and leaves the enemy open, while a plain guard still protects ([The Perfect Window](game-design-patterns-skill.md#the-perfect-window)).
- After an attack the enemy is open for a moment, always as long for the same attack, so whoever watched is paid for it.

## The Hit

- A hit on the player says how hard it was and where it came from, at the edge of the screen, in sound and in the body's reaction.
- A light hit and a heavy one can be told apart at once.
- One hit never leads into the next with no way out between them (stun-lock).

## One Hit, One Source

- The mark, the flinch, the sound, the number and the score all read one resolved hit, so none of them says something else than the others.
- An action's sounds follow the marks in its own animation, never a timer beside it.

## The Check

- A scripted fight in which the player stands still ends in defeat soon. A player who survives by doing nothing means that something hides the danger, such as a crowd that waits too politely.

Rests on: [Reaction Time](../psychology/reaction-time.md), [Predictability](../psychology/predictability.md), [Controllability](../psychology/controllability.md), [Redundant Signals](../psychology/redundant-signals.md).

## Related

- [An Enemy Loses Well](an-enemy-loses-well.md)
- [A Character Knows What It Saw](a-character-knows-what-it-saw.md)
- [Combat Feel](combat-feel.md)
- [Combat Feel: The Hit](combat-feel-the-hit.md)
- [Fair Surprise](game-design-laws-world.md#fair-surprise)
- [Hidden Mercy](game-design-patterns.md#hidden-mercy)
