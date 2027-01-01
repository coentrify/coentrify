# A Place To Fight In

Relevant for: a game whose fights take place in a space the player moves through.

A fight is as good as its place. A good one has more than one way between the two sides, a next safe spot in view, and a price on every better one.

## Why

The best enemy has nothing to decide in a corridor. In a yard with three ways in, the same enemy comes around, falls back and takes the stairs.

## Ways Around

- More than one way leads between the two sides, so each can come around the other.
- Many ways alone turn a fight into chaos. One open stretch between two good covers gives the fight a middle, and the other ways lead past it.
- The enemies hold a ground in front and a ground to fall back to. What makes them fall back is written down, such as how many fell or where the player stands.

## Cover

- The first safe spot stands right at the way in.
- From each cover the next one can be seen, so the player plans a way through in place of waiting.
- The run between two covers is shorter than the pause in the enemy's fire, at the player's own speed. A pause of three seconds and a run of two leave one to decide in.
- Covers stand to the sides as well. In one straight row, nobody has a reason to go around.
- What looks like cover stops shots, and is as high as the body it hides ([A Level Is Sized By The Body](a-level-is-sized-by-the-body.md#the-body)).

## Height Has A Price

- A high spot shows something worth knowing, such as the walk of the guards or a second door, and the climb or the spot itself lies open to fire.
- The ground stays a good way too, so the climb is a choice ([Risk Beside Reward](game-design-patterns-stakes.md#risk-beside-reward)).

## The Right Distance

- Each enemy is at its best at some distance, and the place puts the player there. From too far away an enemy seems blind, and from too close it seems clumsy.

## Before And After

- The player can look at the place before the fight starts. Whoever watches first finds something, such as a ramp to the walkway above.
- After a hard fight comes a place where nothing attacks, with something for the hands to do and the next danger heard from afar ([Contrast](game-design-laws-world.md#contrast)).
- A sign that says safe, such as the click of one kind of door, tells the truth every time.

## The Check

- Code reads the place as data: two ways between the sides that share no door, a next cover in view and within the run from each one, and a ground to fall back to for each group.
- The check fails once on a corridor, before anybody trusts it.
- A log of a fight holds which ways were used. A way nobody takes in ten fights is looked at.

Rests on: [Optimal Arousal](../psychology/optimal-arousal.md), [Predictability](../psychology/predictability.md).

## Sources

- [The Illusion Of Intelligence](https://halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=18), Chris Butcher and Jaime Griesemer, 2002, on ways around, the open stretch, ground to fall back to and the right distance.
- [20 Level Design Tricks](https://x.com/Demetrius_Grego/status/2138786281932894301), on cover, height and the quiet room.

## Related

- [A Group Of Enemies Has Roles](a-group-of-enemies-has-roles.md)
- [A Level Shows Before It Asks](a-level-shows-before-it-asks.md)
- [Natural Breaks](game-design-laws-experience.md#natural-breaks)
