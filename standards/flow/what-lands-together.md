# What Lands Together

Work lands by what it was meant for. The parts of one ask are a ticket each, and reach the trunk in one commit, scoped to the ask.

## Why

A commit is one step in the story of a product. Nine commits for one clock tower tell nine small stories nobody asked for, and run the full checks nine times.

## The Batch

- A batch is an ask with the parts that belong to it, on one branch named after the ask: `feat-1`.
- Each part is a ticket with its own criteria, its own test and its own Done part. The branch keeps a commit per part, and the landing makes one of them ([Commits](../commits/commits.md#ticket-scope)).
- While a part is built, only the checks its files reach are run. The full checks run once, before the batch lands.
- Fresh builders take turns on the branch where the batch is more than one can hold, or where a new thing is made before it is used ([Small Tickets Run As A Relay](../tickets-workflow/small-tickets-run-as-a-relay.md)).
- Two builders side by side each have a branch of their own.

## Sooner

A part lands before the rest for one of two reasons:

- Another ask waits on it.
- The director has to pick or record something before the work can go on.

## Large Asks

An ask that would take days is a few batches, cut where the product is whole after each. Each batch is named after the part its tickets stand under.

## The Check

The [Ready Work Gate](../../tools/specs/ready-work-gate.md) leaves a branch alone while parts of its batch are left to build, and asks for its landing once they are done or one of the two reasons holds.

## Related

- [The Flow](the-flow.md)
- [Landing Parts Of A Story](../git/landing-parts-of-a-story.md)
- [Commits](../commits/commits.md)
