# Work Tracking: The Lists

Every list but the roadmap is a view the wiki generates from the tickets, the way a data loader reads each ticket's folder, front matter and parts at build time, and so are its lists of tickets per folder and per epic. The repository holds the list pages, each with its title and hand-kept sections, and never a generated list, which would go stale. The dev server regenerates a list the moment a file changes. Nobody moves a line by hand: a ticket's place follows from facts written once. The rest of the way the work is tracked is in [Work Tracking](work-tracking.md).

The unit of a list is the story. Each story of the current phase stands on exactly one list: the first whose condition it meets, in this order. A heal stands on one list the way a story does, as a story of one ticket. Refine is the fallback, so nothing falls through. A story's own tickets show on its page. A later phase's story stands on no list: its epic and phase are its home. An epic stands on no list either: the roadmap is its home.

- `processing.md` - every story with a ticket that carries a `feedback` field, which keeps it off the director's inboxes until the conductor clears the field.
- `accept.md` - every story whose open tickets each have a Done part, a line per story, never its tickets, in landing order read from git. Debt never waits on the accept list, since it lands archived, and neither does a story accepted at landing, apart from one whose Done part holds `### For The Director` ([Work Workflow: Acceptance](work-workflow-acceptance.md)).
- `plan.md` - every story with a ticket being built, not landed, with a `go` and an agent, the story waiting on no story still to land, one line per story in a section per agent by its tickets' `agent` field, the section's heading read back from the slug, in the roadmap's order of epics. The plan lists stories, never their tickets, apart from a ticket without a go, which shows under its story marked `new`. The plan holds only what is active: its generated sections.
- `planning.md` - every story whose tickets not yet landed are all ready and whose own page holds no `## To Refine`, as one item, in three groups: the stories with a go that wait for an agent, the stories that wait on a go, and `## Blocked`, the stories that wait on a story still to land, each naming its blocker inline (`STORY-12 - blocked by STORY-9`). A blocker has landed once each of its tickets with a go has a Done part and at least one is finished, a rework ticket apart.
- The lists' code holds a case per state of a blocker: nothing landed, one ticket landed and one open, every ticket landed and waiting for its verdict, a ticket without a go filed into it later, a rework ticket open after the landing, and every ticket archived. A blocked story leaves Blocked in the last four.
- `refine.md` - every other story of the current phase ([The Refine List](work-tracking-refinement.md#the-refine-list)). What a ticket still misses is read in the ticket. A builder's question on a ticket in flight lists the ticket's story at the top of To Refine as well, until it is answered. The hygiene check counts such a story once, for the plan, and fails any other story on two lists.
- `done.md` - every story archived in the last seven days, newest first, a line per story: a story accepted at landing, a debt story and a story accepted at its verdict alike, so what finished is found without the archive. The list is history, never an inbox, and stands apart from the one-list rule for the stories of the current phase.
- A story's day on the done list is the day it moved into the archive, read from git in one process. The lists' code holds a case for a story archived eight days ago, which stands on the done list no more.
- `roadmap.md` - kept by hand, since its order is a decision: every epic, functional and technical alike, a section per phase in the phases' order, each linking its phase page and listing its epics in execution order, then `## Blocked` and `## Waiting For Response` for epics paused on an internal or an external dependency, each naming its blocker inline (`X - blocked by Y`). The roadmap opens with `## First`, what the director put first ([What Comes First](what-is-built-next-what-comes-first.md)), and its phases start at the current one. A passed phase leaves the roadmap, and its page keeps its gate and its verdict.
- Every ticket sits in an epic, a new one in its phase where none fits, so it reaches the lists once its phase is current.
- No backlog and no nice to have list: decided work not yet scheduled waits in its epic and phase.
- A list line is one line: the ticket's id and a link, never a description, a status or history. The one exception is the landing stamp on a story's done list.
- A list page holds its title, its list and its hand-kept sections, never a text on how the list works: the rules stand in the standards, once.
- A hygiene check fails a current-phase ticket whose story stands on no list, or that stands on none by itself, prose on a list page that explains its list, and a passed phase on the roadmap, read from the `Passed:` line of its page ([Work Tracking: Phases](work-tracking-phases.md)).
- A hygiene check fails a ticket whose Depends On names a ticket outside its story, a story whose Depends On names anything but a story or a ticket, and a story's link under Depends On with no code it waits for after it ([Work Tracking: Blocked Stories](work-tracking-blocked-stories.md)).
- The plan's logic lives in one module that the wiki's loader and a command-line script share, so an agent reads the plan without the wiki.
- An agent finds tickets with `ls` and a grep on the front matter, never by reading a whole folder.
- Continuous activities ("Resolve bugs", "Add tests") are never items. A testing push is an epic with a name of its own.
- Before asking the director whether an unbuilt item is still wanted, check for its ticket in its epic.

## Related

- [Work Tracking](work-tracking.md)
- [Work Workflow](work-workflow.md)
- [Work Tracking: Refinement](work-tracking-refinement.md)
- [Work Tracking: Stories](work-tracking-stories.md)
