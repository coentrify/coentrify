# Work Tracking: Refinement

The refine list and the open questions, where a ticket waits until it is ready. The rest of the way the work is tracked is in [Work Tracking](work-tracking.md).

## The Refine List

- Per ticket, the generated list checks what code can of the Definition of Ready: every section of its type's set present, a criterion at least, a Source, no `## Question`, no `## To Refine`, and no workshop mark.
- A ticket's readiness never looks at another ticket.
- A ticket written before a template change passes on the sections of its own time.
- A ticket an agent judges not ready for any other reason gets a `## To Refine` section naming what is still to spec, so the list catches it too.
- A ticket's phase is its epic's. A ticket outside an epic is never on the list.
- The list opens with a `## To Refine` section, a story being built or reworked first in it.
- The rest of To Refine runs in the roadmap's order of epics, under each epic its stories, linked, with their tickets not yet ready, then its tickets still to be put in a story.
- A story leaves once every ticket of it is ready and its own page holds no `## To Refine`, a wait on another story's decision ([Work Tracking: Blocked Stories](work-tracking-blocked-stories.md#waiting-on-a-decision)).
- A ticket with the workshop mark stands apart from its story, under a `## Workshops` section after To Refine, in the same order as To Refine.
- The story of a workshop's ticket still counts it among the tickets to refine.
- A blocked story's tickets are read again once its blocker lands, since what the blocker built can change them.
- Every draft for coentrify that waits for the director stands on the refine list too, linked ([File A Change With Coentrify](../behavior/file-a-change-with-coentrify.md)).
- The list ends with a `## Last In Phase` section: every ticket marked `last` until each unmarked ticket of its phase is archived.

## The Open Questions

A question lives in the ticket that has the unclarity, under `## Question`: the one thing to decide in a plain sentence, then short options, each answerable without opening another doc and one of them recommended with its reasons, then where it came from. The refine list shows every current ticket with a question. A question is never asked only in chat.

- Weigh a question before asking it: when one option is the status quo and the other has no gain the director would feel, keep the status quo and ask nothing.
- Tell the moment the way the user meets it, never by a doc's or an agent's name for it.
- A question listing several items explains each one: what it is as the user meets it, where it stands today, and what each answer changes.
- Options that are sounds, clips or pictures put the sample beside each one.
- Every claim in a question is checked, and says how it was checked. The ticket's Source entries are read first, so a question the log already answers is never asked.
- An answer is logged, moved into the docs or tickets it decides, and the question dropped.
- A question that blocks a builder, or whose answer changes other tickets, names them and goes to the director at once, through the conductor: it never waits for a refinement.
- While a builder is blocked, the conductor can start another builder on ready work.

## Related

- [Work Tracking](work-tracking.md)
- [Work Workflow](work-workflow.md)
- [Writing A Ticket](writing-a-ticket.md)
- [Work Tracking: The Lists](work-tracking-the-lists.md)
