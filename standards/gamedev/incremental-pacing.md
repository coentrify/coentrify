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
- Those numbers are worked out from the level's data by code, and held against the first real playtest.
- Names within one family never contain each other.

## Related

- [Gameplay Chain Template](gameplay-chain-template.md)
- [Substring Locator Collisions](../e2e/substring-locator-collisions.md)
- [Flag Every Addition Of Your Own](../behavior/flag-every-addition-of-your-own.md)
- [Feature Template](../docs/feature-template.md)
