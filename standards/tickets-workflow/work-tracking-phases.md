# Work Tracking: Phases

The phases and the areas, the two layers above the epic. The rest of the way the work is tracked is in [Work Tracking](work-tracking.md).

## Phases

A phase is a step on the product's road, one layer above the epic: one goal and the phase gate that closes it, so the work in it serves that goal and nothing else.

```
# <Phase Name>

Goal: the one outcome this phase delivers.

Gate: the leading question of the phase gate that ends this phase.

Accept: at landing, or by verdict.

Passed: the verdict, once the gate is called.

## Done When

- One observable condition per bullet.

## Not In It

- What waits for a later phase.
```

- A phase's gate ([Project Lifecycle](../behavior/project-lifecycle.md)) is written as its leading question, with Done When listing what answers it.
- A hygiene check fails a phase page without its `Gate:` line.
- A phase's `Accept:` line says how its stories are accepted ([Work Workflow: Acceptance](work-workflow-acceptance.md)). An iterative phase, where a piece changes round by round, accepts `at landing`. A phase that finishes, gated on a set list, accepts `by verdict`, which a phase without the line takes.
- A passed phase carries its `Passed:` line below `Gate:` and `Accept:`, with the verdict. Every check that asks whether a phase has passed reads that line, never the roadmap, which a passed phase leaves ([Work Tracking: The Lists](work-tracking-the-lists.md)).
- Which epics belong to a phase lives only in each epic's `phase` field. The wiki lists a phase's epics on its page.
- Work is planned as tickets for the current phase and the next one. What lies further waits as an idea in `docs/ideas/` until its phase is next, since its prerequisites have not checked out yet ([Processing The Ideas](processing-the-ideas.md)). A phase whose work may start earlier says so, as a game's lore does ([Game Work Workflow: Design Ticket Types](../gamedev/game-work-workflow-design-ticket-types.md)).
- Anything that does not serve the current phase's goal waits for its phase, never refined or built early. Bugs and debt are filed as tickets in any phase, since each records a fact: one that does not hurt the goal waits ([Dev Tiers](../behavior/dev-tiers.md)).
- A ticket's phase and priority are the director's call. An agent files a finding in the phase where it hurts the goal, a later one unless it hurts the current goal now, and leaves the priority out.
- A game's phases, in their four stages, are in [Game Phases](../gamedev/game-phases.md).

## Areas

An area is a category of the product (the checkout, the UI), one layer above the epic like a phase, which is a step of the road. An area is a page, an epic's `area` field names it, and the wiki lists an area's epics on its page the way it lists a phase's.

## Related

- [Work Tracking](work-tracking.md)
- [Work Workflow](work-workflow.md)
- [Project Lifecycle](../behavior/project-lifecycle.md)
- [Processing The Ideas](processing-the-ideas.md)
