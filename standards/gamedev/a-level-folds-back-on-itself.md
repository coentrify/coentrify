# A Level Folds Back On Itself

Relevant for: a game whose levels the player comes back through.

A level's ways bend around and meet again, so the player comes out somewhere known, and what was walked before is new or short the second time.

## Why

A walk back through empty rooms teaches nothing and feels long. A door that opens onto the first campfire shows in one glance how far the player has come.

## The Shortcut

- The locked side is seen early, such as a barred gate beside the first camp. The gate opens from the far side.
- The way around leads back to it, and the camp shows through the bars before the latch is lifted.
- The player comes out where the place can be recognized, facing something they know.
- After the gate is open, the next try starts close to where the last one ended ([The Quick Retry](game-design-patterns-skill.md#the-quick-retry)).

## The Way Back Has Changed

- Where the player has to walk a way twice, one plain thing is different: the canal was dry, and now it is full.
- What was only to look at becomes the way. The balconies above the dry canal are the stepping stones over the water.
- One change is enough, and the player saw or caused it.

## The Side Way

- The main way stays in view where a side way leaves it.
- At the far end stands something worth the walk ([Exploration Is Rewarded](game-design-laws-experience.md#exploration-is-rewarded)).
- The side way comes out farther along the main one, beside something known. Nobody walks back the same way.
- A side way is short enough to remember where the main one was going.

## Where All Ways Meet

- Before something every player should see, all ways run together for a moment, roofs included, and face it.
- The place opens again right after, and the player chooses how to go on.

## The Check

- Code walks the level's ways as data: each shortcut joins two places the player knows by then, each side way ends farther along than it began, and no way to what all should see goes past it ([No Dead Ends](game-design-laws-world.md#no-dead-ends)).
- The walk from a shortcut to the next try is given in seconds, beside the long way.
- After a playtest the player says where a shortcut came out, before turning around to look.

Rests on: [Cognitive Maps](../psychology/cognitive-maps.md), [Reference Dependence](../psychology/reference-dependence.md).

## Sources

- [20 Level Design Tricks](https://x.com/Demetrius_Grego/status/2138786281932894301), on the locked shortcut, the return trip, the loop on the side and the funnel.

## Related

- [A Level Shows Before It Asks](a-level-shows-before-it-asks.md)
- [A Tool That Opens The World](game-design-patterns-systems.md#a-tool-that-opens-the-world)
- [Wayfinding](wayfinding.md)
