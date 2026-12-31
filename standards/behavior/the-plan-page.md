# The Plan Page

What goes now and what does not start stand on one short page, `docs/development/plan.md`. The entry point loads the page, so every session holds the page itself, and code holds each start of a builder against it.

## Why

A director says "no new features until the foundation stands". The agent writes it down, and then a long day is compacted eleven times. The second summary keeps "the foundation first, then features", and every later one copies that. The stop is gone, features start one after another, each of them sensible, and the page with the stop stands unopened the whole time.

## The Page

```
# Plan

## What Goes Now

From [what the director said](/records/log/2026-10-23#1405).

1. Paying works from start to finish: [STORY-12](/stories/STORY-12), [BUG-31](/bugs/BUG-31)
2. Finding an old order: [EPIC-4](/epics/EPIC-4)

## What Does Not Start

- No new feature until paying works: `FEAT`, apart from FEAT-60. The director alone ends it ([14:05](/records/log/2026-10-23#1405)).

## Promised

- A round to play once paying works.
```

- What Goes Now holds three to five numbered parts in their order, each with a name in the words of the product and the tickets, stories or epics it needs. A list of everything puts nothing first.
- A last part named "The rest of the line" opens the plan to all other work, once nothing of the parts before it waits.
- Promised holds what the director was told would come. What waits on the director stands in the studio or on the lists, never here a second time.
- The page changes in the turn the director speaks ([The Plan Page: Changing It](the-plan-page-changing-it.md)).
- Each part names the stage of the user's journey it serves ([The Plan Page: The User's Journey](the-plan-page-the-users-journey.md)).
- The page stays under 50 lines, since every session loads it. What a part needs stands in its tickets.
- The simple workflow has a shape of its own for the page ([Plan Template](../simple-workflow/plan-template.md)).

## A Stop Is Written As A Stop

- A stop has a heading of its own, and says what it holds, until when, and that the director alone ends it.
- "First this, then that" is no stop. Retold once, only the "this" is left.
- A stop holds whatever the parts say. An exception stands in the stop's own line, after "apart from".

## After A Compaction

- An entry point that imports the page brings it back as it stands on disk. Elsewhere a hook prints the page, or the agent opens it before anything else ([Reload The Standards After Compacting](reload-the-standards-after-compacting.md)).
- Where a summary and the page differ, the page holds.
- A new stop or limit a summary names and the page lacks is looked up in the log, and written on the page.

## The Check

- The Plan Check, a base script in the tools, refuses an entry point that leaves the page out, a page past 50 lines, and a stop with no log entry ([Plan Check](../../tools/specs/plan-check.md)).
- The Ready Work Gate reads the page from disk at each start of a builder, and refuses what the plan leaves out or stops ([Ready Work Gate](../../tools/specs/ready-work-gate.md#the-plan)). With `update` on `automatic`, the update of coentrify starts beside the plan.
- Every line that names work to start takes it from Next Work, which names nothing outside the plan ([Next Work](../../tools/specs/next-work.md#the-plan)).
- No script can tell whether the page still says what the director means. Whenever the director asks what is being worked on, the page is read again and the answer comes from it.

## Related

- [The Plan Page: The User's Journey](the-plan-page-the-users-journey.md)
- [The Plan Page: Changing It](the-plan-page-changing-it.md)
- [Always Work From A Plan](always-work-from-a-plan.md)
- [What Is Built Next](../tickets-workflow/what-is-built-next.md)
- [Feedback Starts A Dive](feedback-starts-a-dive.md)
