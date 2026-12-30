# Incremental Pacing

Pacing is a game mechanic of its own. Every level gets a pacing doc under a pacing folder in the docs that mirrors the level's configuration: the currency, the goal and its size, the unlock gates, the tiers of producers with cost, output and what opens and reveals them, the upgrade lines with cost and effect, the hints per progress, the odds of encounters. A pacing doc and its level's configuration change together.

## Why

The director tunes a level's pacing from its pacing doc, without reading code.

## How To Apply

- A table per level makes the curve visible at a glance, the tiers comparable and the gaps findable.
- Names of producers, upgrades, tiers, hints and units are content, filled in as [Game Work Workflow](game-work-workflow.md#content) says and recorded in the pacing doc. Level names never travel between projects.
- A new level's pacing goes into its pacing doc together with its build, the agent's numbers under the ticket's Veto. A level's build mirrors its pacing doc.
- An unlock gate is written as a rule the player can feel, such as the next producer after the second upgrade, with the reason next to it.
- A getting-used period sits between a new mechanic and the next: the new one is used by hand for a while, such as a few dozen clicks, before anything runs on its own.
- A level's pacing doc says what the player starts with and ends with at the least, so a gap to the next level shows ([A Whole Is Proven By Its Parts And Their Gaps](../tests/a-whole-is-proven-by-its-parts-and-their-gaps.md)).
- Prices and lulls stand in the player's unit: a price in minutes of earning, the longest stretch with nothing new in minutes, and what is left unspent at the end.
- Those numbers are worked out from the level's data by the game's own functions, wherever code can call them, and held against the first real playtest.
- A sum made by a formula beside the game misses the game's rounding, its caps and the order of its factors. Such a sum is first held against one number the running game showed, and the pacing doc names that number.
- A total the pacing doc holds is worked out again by a unit case through the game's own code, which fails on a difference.
- Names within one family never contain each other.

## A Limit Through The Whole Game

A limit that runs through every level, such as a supply that only shrinks, can be fine in each level and still make the game impossible to finish.

- Such a limit has one table: a row per level, with what the level's required steps take from it and what is left after. A level is done once its row stands.
- A voyage with 100 barrels of water, where the third island leaves 12 and the fourth asks for 30, shows its fault in the table.
- A unit case adds up the required cost of every level from the game's configuration, and fails at the level where the sum passes the limit.

## Related

- [Incremental Pacing: What Keeps The Player Going](incremental-pacing-what-keeps-the-player-going.md)
- [Gameplay Chain Template](gameplay-chain-template.md)
- [Substring Locator Collisions](../e2e/substring-locator-collisions.md)
- [Flag Every Addition Of Your Own](../behavior/flag-every-addition-of-your-own.md)
- [Feature Template](../docs/feature-template.md)
