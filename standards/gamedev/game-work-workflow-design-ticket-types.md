# Game Work Workflow: Design Ticket Types

The two ticket types of a game's Design stage, Lore and Game, and how each lands. The rest of the game layer is in [Game Work Workflow](game-work-workflow.md).

## Why

The Design stage decides the game on paper, so its work ends in decided docs, each tracked as a ticket of its kind.

## How To Apply

A game's work in the Design stage is tracked in two types of its own, on top of [Work Tracking](../tickets-workflow/work-tracking.md#types). Both carry the sections of a Debt ticket ([Ticket Template](../tickets-workflow/ticket-template.md#sections-per-type)).

- Lore and Game tickets end in a decided doc, so each gets the director's verdict, like a Docs ticket, apart from a ticket of a story accepted at landing, which is accepted as it lands ([Work Workflow: Acceptance](../tickets-workflow/work-workflow-acceptance.md)). A Lore ticket that processes content lands under Veto instead ([Content Template](content-template.md#how-to-apply)).
- Lore, in `lore`, prefix `LORE`: the design of the world and its story. A Lore ticket's outcome is a decided doc in `docs/lore/` or `docs/world/` ([Docs Folder Structure](../docs/docs-folder-structure.md#knowledge)), or the entries in `docs/content/` that it processes. Lore tickets carry the Lore and World Building phases. Lore starts as soon as the ideas are processed, from Concept on: the Lore and World Building phases are where it is done, never where it may begin.
- Game, in `game`, prefix `GAME`: the design of the game. A Game ticket's outcome is a decided feature doc and the feature tickets it leads to, refined once their phase comes. Game tickets carry the Shaping, Demo, Gameplay, First Playable and Game Design phases.
- The Concept stage has no tickets, apart from its prototype's and the Lore tickets that start there. Any other idea waits in `docs/ideas/` until its phase is next ([Processing The Ideas](../tickets-workflow/processing-the-ideas.md)).
- A Game or Lore ticket names, in its Current Situation, each conflict between the docs and the intended design that it resolves, one per bullet.
- A Lore or Game ticket asks the director only what its skeleton needs to hold together. Each open point is marked skeleton or detail first. A detail takes the content rule under Veto, or waits as Content ([Content Template](content-template.md)), and the report names the details it filled.

## Related

- [Game Work Workflow](game-work-workflow.md)
- [Game Phases: Design](game-phases-design.md)
