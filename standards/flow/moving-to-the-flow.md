# Moving To The Flow

A project on the tickets workflow moves to the flow with one setting. What is open is finished in its old shape, and what is new is filed under its ask.

## Why

A move that rewrites every ticket stops the work for days, and a mistake in it reaches everything at once.

## The Move

1. The builders at work finish and land.
2. `"workflow": "flow"` goes into `coentrify.json`, and the flow's standards are adopted.
3. The project's own checks on stories, epics and lists are switched off, each named in the move's ticket. The checks on ids, links, sections and Done parts stay.
4. Next Work is run and read once by a fresh eye: is what stands first what should come first?
5. The wiki's start page leads to the studio. The refine, planning, accept, plan, processing and done pages go, and so do the pages of records the flow works out, once their open lines are filed.

## What Is Open

- A ticket with a `story` field is read as a part of that story, so it is built with nothing changed.
- A go on each ticket keeps counting.
- An open story or epic page stays until its last ticket has landed, and is then archived.
- What waits on a refine or an accept list is gone through once: a real question goes to the studio, and the rest is decided or accepted.
- The archive stays as it is.

## Going Back

The setting goes back to `tickets`. A ticket filed in between gets a `story` in place of its `parent`, and nothing else has changed.

## Related

- [The Flow](the-flow.md)
- [The Check-Up](../behavior/the-check-up.md)
- [Work Tracking](../tickets-workflow/work-tracking.md)
