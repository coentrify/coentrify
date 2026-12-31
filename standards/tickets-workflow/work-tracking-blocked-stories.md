# Work Tracking: Blocked Stories

A story waits on another story only for code it builds on, naming that code, or for a decision its refinement needs, naming that decision. The stories themselves are in [Work Tracking: Stories](work-tracking-stories.md).

## Blocked On A Story

- A story can be blocked on a story, the level the go is given at, only for code it builds on: a mechanic, a view or a system the other story builds.
- A block is avoided first: the order is made irrelevant, each story started by itself from a skeleton or a seeded scenario, or the shared piece is extracted into a small story of its own that unblocks both.
- A state a story needs, such as a choice the player made or a stage reached, is seeded by a scenario and is never a wait.
- A story that reads data another story writes defines the field when it builds first, a scenario seeding the field until the other story writes it.
- A blocked story's page names under Depends On each story or ticket it waits on, with the code it waits for after the link: `- [The Map](/tickets/STORY-9), for the roads its towns are built along`.
- A hygiene check fails a story's link under Depends On with no code named after it, and its failure names this page and the fix: name the code, or drop the wait where a scenario can seed what the story needs.
- A blocked story is refined and given its go like any other.
- A blocked story gets its builder once every story it waits on has landed on main, without waiting for a verdict, since the code it builds on stands on main from the landing.
- A story that waits for one piece of a story that keeps growing names the ticket that makes the piece: `- [Search In Titles](/tickets/FEAT-31), for its index`.
- A blocker has landed once each of its tickets with a go has a Done part and at least one is finished, a rework ticket apart, as the accept list reads it ([Work Tracking: The Lists](work-tracking-the-lists.md)).
- A rework of a story it waits on never holds a blocked story back.
- A rework that changes the code a blocked story builds on is named to that story's builder by the conductor once it lands, so the builder rebases onto it.

## Waiting On A Decision

- A story whose refinement waits on a decision made in another story holds a `## To Refine` on its own page, a line per wait naming that story and the decision: `- [Pricing](/tickets/STORY-4), for the discount tiers`.
- Such a story stands whole under To Refine on the refine list, none of its tickets ready or queued, whatever their go ([Work Tracking: Refinement](work-tracking-refinement.md)).
- A landed change of the other story is read against the docs it changed, never its ticket.
- The wait ends when the decision stands in the docs, and the line leaves the story's page.

## Related

- [A Step Waits For What Replaces Its Base](a-step-waits-for-what-replaces-its-base.md)
- [Making And Using Are Separate Tickets: One Layer At A Time](making-and-using-are-separate-tickets-one-layer-at-a-time.md)
- [Work Tracking: Stories](work-tracking-stories.md)
- [Work Tracking: The Lists](work-tracking-the-lists.md)
- [Work Tracking: Refinement](work-tracking-refinement.md)
