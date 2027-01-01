# A Level Is Sized By The Body

Relevant for: a game whose levels a character moves through.

A level's sizes come from the body that walks it, stand as data, and are held against that body by code before any art is made.

## Why

A level drawn by eye looks right from above. A door is then too low, a stair too steep and a square a minute wide, and each is found once the art stands on it.

## The Body

- The body's numbers stand in one place: its width, its height, the height of its eyes, the highest step, the steepest slope, the jump's height and reach, and its speed walking and running.
- An opening, a corridor, a stair, a gap to jump and a cover to hide behind each get their size from those numbers, with room to spare.
- A path the player has to stay on, such as a ledge, a bridge or a track, is as wide as the speed it is meant for: twice as wide is taken about twice as fast.
- With a camera that follows behind the body, an opening and a room have room for the camera too, so a door never pushes the view into the back of the head.
- What the player works at or stands under is judged through the player's own camera as well ([Judged At The Eye](asset-layers-parts-and-stand-ins.md#judged-at-the-eye)).
- A distance is given in seconds of walking, never in meters alone.
- A change to the body's numbers holds every level against them again.

## Before The Art

- The level stands as plain shapes first, and code proves it there: each start stands on free ground, each opening lets the body through, each stair can be climbed, each jump can be made, and every place that matters can be reached ([Navigation](navigation.md)).
- What a level asks of the player is held against what the level before left them with ([A Whole Is Proven By Its Parts And Their Gaps](../tests/a-whole-is-proven-by-its-parts-and-their-gaps.md)).
- The checks read the level's data. No agent plays the level to prove it.

## Dressing

- What a place is dressed with says who uses it ([Clutter Tells Who Was There](clutter-tells-who-was-there.md)).
- Dressing a level never changes how it plays: the ground that can be walked, the lines of sight and the cover are the same before and after, and code compares the two.
- A decoration the player could bump into has no collision, or stands where nobody walks.
- The dressed level is audited as a whole, beyond each model: what floats above its ground, what sinks into it, what stands inside another thing, and what lies in one plane with another and flickers.

## The Check

- The proof is run once on a level with a door too low and a start inside a wall, and fails on both.

Rests on: [The Steering Law](../psychology/the-steering-law.md).

## Related

- [A Level Shows Before It Asks](a-level-shows-before-it-asks.md)
- [A Place To Fight In](a-place-to-fight-in.md)
- [Collision Proxies](collision-proxies.md)
- [Navigation](navigation.md)
- [What Agents Get Wrong In A Game](what-agents-get-wrong-in-a-game.md)
