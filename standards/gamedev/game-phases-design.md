# Game Phases: Design

The second stage of a game ([Game Phases](game-phases.md)). Design is convergent: the game is decided, on paper and in a first playable.

## Lore

The skeleton of the lore, the red thread of the world: how the story starts, how it ends and how its parts connect, with the main questline, its key people, its secret, and the side lines the main one cannot do without. The main parts are there and fit. Not every dialog and every person: side characters, side quests and references are Content, made as the skeleton they hang on stands ([Content Template](content-template.md)). Done When: the lore holds its skeleton and the director has approved it. Lore's work is Lore tickets, which may start from Concept on ([Game Work Workflow: Design Ticket Types](game-work-workflow-design-ticket-types.md)). Gate: do the main parts fit together?

## World Building

The world itself: its places, how they connect and how big it is. A world the player finds the way in is built for it ([Wayfinding](wayfinding.md)). World Building's work is Lore tickets. Gate: does the world hold what the lore and the gameplay need?

## Shaping

Optional, with the Demo, right before it: every piece the demo needs takes its shape, round by round, the look, the assets and the layout. Every story of Shaping is refined and given a go, and accepted at landing ([Work Workflow: Acceptance](../tickets-workflow/work-workflow-acceptance.md)). Gate: are the shapes ready to finish?

## Demo

Optional, for a game whose look is the bigger unknown: a prototype at a higher level, built before the gameplay is decided. A demo is one small part of the world that looks, feels and plays the way the game should, with the style sample, a machine or a minigame, and the core loop in it. Only what a demo holds is specced, so the rest stays open to try out, and what it teaches feeds Gameplay and the style. The industry also calls a demo a vertical slice. The Demo completes and exports the demo from the shapes, and the director accepts each story. Done When lists the topics the demo needs, such as three vehicles, checked at the Demo's end. Gate: does the demo look, feel and play the way the game should?

## Gameplay

The main gameplay: the core loop, the chain it opens ([Gameplay Chain Template](gameplay-chain-template.md)) and the main mechanics. Gameplay's work is Game tickets. Gate: is the main gameplay decided?

## First Playable

The first build of the real game, once the gameplay is decided: one of everything, rough, in the real project, with one of each kind of content and one of each mechanic playable together. Game tickets design the first playable, and the Feature tickets they lead to build it. Gate: does the core hold up when played?

- The first playable shows that the core holds up when played, and that the project builds end to end.
- Beside the first playable stands a style sample, or the demo's: a few assets at target quality, made in the test world, which set the look and show what a part costs ([Asset Layers](asset-layers.md#the-test-world)). The look is written into the game's style, which every blueprint takes ([Asset Layers](asset-layers.md)).
- The first playable is built fast by design, and the frame budget is split per system once its systems stand ([Fast By Design](fast-by-design.md), [Frame Budget](frame-budget.md)).
- Nothing else is polished, since polish waits for Alpha.

## Game Design

The world translated into the game's levels and features, represented by docs and tickets. Nothing is built. Done When: every part of the world has its levels and features in docs and filed tickets, refined once their phase comes, and the director has approved the design as a whole. Game Design's work is Game tickets. Gate: is the whole game on paper? The Game Design gate's check questions weigh the mix too ([Gate Check Questions](gate-check-questions.md#design)).

## The Order

- Lore, World Building and Gameplay lean on each other.
- When Design starts, the agent asks which is the bigger unknown, the look or the gameplay, and recommends Shaping and a Demo where it is the look.
- The world is built from the taste and the lore: World Building starts once a look is picked from concepts, in a game whose look matters, and the lore's skeleton stands ([A Product Is Seen Before It Is Taken Apart](../behavior/a-product-is-seen-before-it-is-taken-apart.md)). Until then the work is concepts.
- Each phase goes only as deep as its gate needs, and leaves the details as Content ([Processing The Ideas](../tickets-workflow/processing-the-ideas.md)).
- The skeleton they decide is the frame: decided once and kept stable, so content fills its gaps later.
- The order on this page is the default, and a phase gate may send the game back a phase.

## Related

- [Game Phases: Concept](game-phases-concept.md)
- [Game Phases: Development](game-phases-development.md)
- [Game Work Workflow](game-work-workflow.md)
