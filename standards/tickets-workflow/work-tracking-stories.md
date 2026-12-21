# Work Tracking: Stories

A story is one layer between the epic and the ticket: the unit the director refines, gives a go and accepts, and the unit one builder builds ([Agent Roles](agent-roles.md#the-builder)). The ticket stays the unit of building, small and refined part by part. The rest of the way the work is tracked is in [Work Tracking](work-tracking.md).

- A story of product work is a stretch of the product the director uses from start to end.
- A story of debt or docs is a group of tickets of one epic that share an area and the load of their checks.
- A debt story gets a go and no verdict: it ends when its last ticket lands. A story accepted at landing gets a go and ends the same way ([Work Workflow: Acceptance](work-workflow-acceptance.md)). A docs story gets the director's verdict, like a feature, since the director decides what the docs say.
- A debt story is cut in refinement to be light, with no browser suite, or heavy, never mixed.
- A ticket joins the story whose stretch of the product it changes ([Work Tracking: Which Story](work-tracking-which-story.md)).
- A ticket names its story in its `story` field. Every ticket of the current phase stands in a story, a heal and an epic apart, so the planning page holds stories alone. A ticket not yet in a story waits on the refine list, marked to be put in one. A hygiene check fails a ticket of the current phase with neither a story nor that mark, and where the project files tickets through a script of its own, the script refuses to file such a ticket.
- A story is a page in `stories` with an id of its own, `STORY-8`, and its epic in its `epic` field: what to use, and how to reach and test it: a seeded scenario, a level, an editor, or the wiki page for docs.
- The wiki lists a story's tickets on its page from their `story` field, in three lists: to refine, ready and done. A rework ticket carries a rework mark on the story's page.
- A story's done list runs newest first, and each line ends with the date and time its ticket was done, read from its landing commit: `` `2026-12-31` `11:23` ``.
- The director gives a story's go and verdict by its id: `STORY-8 go`, `STORY-8 accepted`.
- A story is sized to fit one builder's context, its new things aside. A story that does not fit is split in refinement.
- A ticket waits only inside its story: its Depends On and its To Refine name tickets of its own story alone, the builder's order. A wait on another story stands on the story's page ([Work Tracking: Blocked Stories](work-tracking-blocked-stories.md)).
- A hygiene check fails an open ticket whose To Refine or Depends On links an open ticket of another story, and its failure names the fix: the wait moves to the story's page.
- A story can be blocked on a story, the level the go is given at, for code it builds on alone ([Work Tracking: Blocked Stories](work-tracking-blocked-stories.md)).
- The director's findings on a story that change its own stretch become new tickets in it, each tagged with the landed ticket it redoes in its `rework` field, so rework is counted and its causes are found. A landed ticket is never reopened, and nothing in it changes but a link whose page moves and the draft for coentrify once its issue is filed ([Work Tracking](work-tracking.md#the-archive)).

## Related

- [Work Tracking: Which Story](work-tracking-which-story.md)
- [Work Tracking: Blocked Stories](work-tracking-blocked-stories.md)
- [Work Tracking](work-tracking.md)
- [Work Workflow](work-workflow.md)
- [Building A Ticket](building-a-ticket.md)
- [Agent Roles](agent-roles.md)
