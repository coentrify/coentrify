# Work Tracking: Refinement

The refine list, where a story waits until its tickets are ready. The questions a ticket waits on are in [Work Tracking: Open Questions](work-tracking-open-questions.md). The rest of the way the work is tracked is in [Work Tracking](work-tracking.md).

## The Refine List

- Per ticket, the generated list checks what code can of the Definition of Ready: every section of its type's set present, a criterion at least, a Source, no `## Question`, no `## To Refine`, and no workshop mark.
- A ticket filed without a section its type needs fails a hygiene check at filing ([Writing A Ticket](writing-a-ticket.md#style)).
- A ticket's readiness never looks at another ticket.
- A ticket written before a template change passes on the sections of its own time.
- A ticket an agent judges not ready for any other reason gets a `## To Refine` section naming what is still to spec, so the list catches it too.
- A ticket's phase is its epic's. A ticket outside an epic is never on the list.
- The list opens with a `## To Refine` section, a story being built or reworked first in it.
- The rest of To Refine runs in the roadmap's order of epics, under each epic its stories to refine, linked, and no ticket.
- A ticket in no story stands under its epic as a story of one ticket, marked while it is still to be put in a story.
- A story's page leads to its tickets, those not yet ready apart from the ready and the done ones ([Work Tracking: Stories](work-tracking-stories.md)).
- A story leaves once every ticket of it is ready and its own page holds no `## To Refine`, a wait on another story's decision ([Work Tracking: Blocked Stories](work-tracking-blocked-stories.md#waiting-on-a-decision)).
- A ticket with the workshop mark is never ready, so its story stays on the list.
- A blocked story's tickets are read again once its blocker lands, since what the blocker built can change them.
- Every draft for coentrify that waits for the director stands on the refine list too, linked ([File A Change With Coentrify](../behavior/file-a-change-with-coentrify.md)).
- The list ends with a `## Last In Phase` section: every ticket marked `last` until each unmarked ticket of its phase is archived.

## Related

- [Work Tracking: Open Questions](work-tracking-open-questions.md)
- [Work Tracking](work-tracking.md)
- [Work Workflow](work-workflow.md)
- [Writing A Ticket](writing-a-ticket.md)
- [Work Tracking: The Lists](work-tracking-the-lists.md)
