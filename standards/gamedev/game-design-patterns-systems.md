# Game Design Patterns: Systems

Patterns in which a few parts meet, and more comes out of them than was put in. What a pattern is and when a game uses one is in [Game Design Patterns](game-design-patterns.md).

## Why

A game made of single features is used up as fast as it is made. Parts that act on each other give the player something to find that nobody wrote down.

## Parts That Work Together

Things the player collects do more together than apart, and the player finds out which (synergy).

- A thing carries traits, such as wet or burning, and other things answer to the trait, never to the thing by name. A new thing then works with the old ones by itself.
- The first pair comes early and is plain: oil, and then fire.
- A few pairs are stronger than anything else, and finding one is the reward.
- The game lists no pairs, and shows plainly what a pair did.
- Code reads the traits and lists each one that nothing answers to.
- The pattern fails when every strong pair is tuned down until none stands out.

Rests on: [The Generation Effect](../psychology/the-generation-effect.md), [Effort And The IKEA Effect](../psychology/effort-and-the-ikea-effect.md).

## A Tool That Opens The World

A new tool turns places the player already passed into ways on.

- The closed place is seen well before the tool ([Desire Before Reward](game-design-laws-progress.md#desire-before-reward)).
- The tool is something to do, such as a rope to swing on, and is wanted for itself. A key opens a door and is done.
- The way from the tool leads past a place it opens.
- What it opens is worth the way back, and the way back is short ([No Dead Ends](game-design-laws-world.md#no-dead-ends)).
- The pattern fails when the tool works on one door alone.

Rests on: [Curiosity As An Information Gap](../psychology/curiosity-as-an-information-gap.md), [Cognitive Maps](../psychology/cognitive-maps.md).

## Rules That Meet

A few rules hold for everything and act on each other, so things happen that nobody wrote: rain puts the torch out, and the guard cannot see.

- A rule is about a material or a state, never about one thing by name, and holds for the player, the enemies and the world alike.
- A new thing answers to at least two rules that stand.
- Each rule is met alone and in safety first ([Adopt, Repeat, Confirm](game-design-laws-guidance.md#adopt-repeat-confirm-arc)).
- A trick the player finds stays, as long as the game can still be finished ([No Softlock](game-design-laws-progress.md#no-softlock)).
- Each pair of rules is run once in code on a small scene ([Deterministic Simulation](deterministic-simulation.md)).
- The pattern fails at the first exception nobody explains, such as the one wooden door that never burns.

Rests on: [The Generation Effect](../psychology/the-generation-effect.md).

## Related

- [Game Design Patterns](game-design-patterns.md)
- [Game Design Patterns: Choices](game-design-patterns-choices.md)
- [Game Design Patterns: Skill](game-design-patterns-skill.md)
- [Game Design Patterns: Stakes](game-design-patterns-stakes.md)
- [Emergent Gameplay](game-design-laws-progress.md#emergent-gameplay)
