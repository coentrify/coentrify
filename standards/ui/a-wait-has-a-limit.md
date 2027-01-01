# A Wait Has A Limit

The moments in which a user waits for the product, such as its start, a screen that opens or a search, stand on one short list, and each has a limit that a check holds. The frames of a game have a [Frame Budget](../gamedev/frame-budget.md).

## Why

A product gets slower by a little with each change, and no single change looks guilty. Users notice after weeks, when the cause lies under a hundred landings.

## The List

- The waits a user meets most come first, about five in all: the start, the first screen, opening, saving and searching.
- A limit follows what a person feels: within a tenth of a second the answer feels like the user's own act, and within a second the thought holds.
- The limit counts on the slowest device the product is meant for, with as much data as a heavy user has ([A Check Runs At Full Size](../tests/a-check-runs-at-full-size.md)).
- A wait already over its limit is held at what it takes today until the work on it lands, so it never gets worse meanwhile.
- The list stands in the workspace docs.

## Counted At A Landing

- Seconds differ from run to run on a busy computer. What a wait is made of does not: the requests, the bytes loaded, the queries and how often a list is drawn.
- A case holds those counts, and plays when a change reaches the wait ([Test Design: Run What A Change Reaches](../tests/test-design-run-what-a-change-reaches.md)).
- A change worth a higher count moves the limit first, in a commit of its own. The report names it in what the user feels, such as a start that takes half a second longer, for a veto.

## Timed Before A Release

- The seconds are timed on the build that ships, with the computer to itself, beside those of the last release ([A Measured Number Is Vetted](../reporting/a-measured-number-is-vetted.md)).
- A wait over its limit is a bug, mended where the time goes, and never hidden behind an animation.

Rests on: [Response Time Limits](../psychology/response-time-limits.md).

## Related

- [Communicate State](communicate-state.md)
- [A Check Runs At Full Size](../tests/a-check-runs-at-full-size.md)
- [Profile Before Optimizing](../gamedev/profile-before-optimizing.md)
