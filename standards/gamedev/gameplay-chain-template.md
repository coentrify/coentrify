# Gameplay Chain Template

A game writes its gameplay chain down as a spec, a link per want: what the player wants, what answers it, and what the player wants next ([Each Loop Opens The Next](game-design-laws-progress.md#each-loop-opens-the-next)).

## Why

A gap in the chain shows on paper, long before a player runs into it and quits.

## A Link

- Want - what the player wants.
- Felt By - what in the game makes the player feel the want.
- Answer - what fulfills the want, and what it costs.
- Opens - the want that follows.
- Seen Before - where the player meets the next want while still on the way to the answer.

## The Form

A table fits, since a gap shows as an empty cell. Another form is as good when each link answers the same five points. A made-up example, from a game about a bakery:

| Want | Felt By | Answer | Opens | Seen Before |
| --- | --- | --- | --- | --- |
| A second oven | the shelves are empty by noon | an oven, for a week of sales | a helper | the baker across the street has one |
| A helper | bread burns, with two ovens and two hands | a helper, for a daily wage | more sales | the wage stands on the notice, beside what the shop earns |
| More sales | the wage eats the profit | a stall at the market, for a permit | a shop in the city | the city's buyers walk past the stall |

## Reading The Chain

- A want with no answer breaks the chain, and so does an answer that opens nothing.
- A next want the player meets only after the answer comes too late, and is shown earlier.
- The last link opens nothing, since the game ends there.
- Whether a player feels a want is seen in play, never on paper.
- Where an answer costs something, what the links before it leave the player with at the least covers that cost. Less is a gap, and disproves the chain at that link ([A Whole Is Proven By Its Parts And Their Gaps](../tests/a-whole-is-proven-by-its-parts-and-their-gaps.md)).

## How To Apply

- The chain is a page of the feature docs, `docs/features/gameplay-chain.md`, decided in the Gameplay phase from what the prototype taught ([Game Phases: Design](game-phases-design.md#gameplay)).
- A change to a goal, a price or an unlock changes its link in the same commit.
- The numbers of a level stand in its pacing doc ([Incremental Pacing](incremental-pacing.md)).
- A link not built yet names its ticket, as any part of a feature doc does ([Feature Template](../docs/feature-template.md)).

## Related

- [Each Loop Opens The Next](game-design-laws-progress.md#each-loop-opens-the-next)
- [Prototype Phase Template](prototype-phase-template.md)
- [Incremental Pacing](incremental-pacing.md)
