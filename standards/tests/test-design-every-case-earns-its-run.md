# Test Design: Every Case Earns Its Run

How a suite keeps only the cases that each catch something, so every run pays for itself. The rest of test design is in [Test Design](test-design.md).

## Why

A case that catches nothing new still costs every run, and one pinned to the internals fails on a change that broke nothing.

## One Thing Per Case

- A case holds one thing the product can do. Two things that each have a case, such as walking to a person and trading with one, get none together, since the two together follow from both.
- That one part hears of another, such as a finished job that ticks off a goal, is a thing of its own, and its case stands the two parts alone.
- A fault that shows only where two things meet names a thing nobody had written down. What passes between the two gets its line, then its case.
- A long test that is cut up is cut by the lines of the spec, never by the steps of the journey it walked.
- The overview test of a feature joins what has cases on purpose. That test is a take for its recording, proves nothing new and plays with no landing ([Per-Feature Overview Test](../e2e/per-feature-overview-test.md)).

## Every Case Earns Its Run

- Each case catches a failure no other case catches.
- A case is weighed against two imagined edits: one that breaks the behavior, which the case must fail on, and one that only reshapes the internals, which it must pass.
- A case another case already covers is merged into it or dropped.
- Outcomes that differ in result, state or message are distinct, and each keeps a case of its own ([Gestures In Tests](gestures-in-tests.md)).
- The costlier the run, such as an engine, a browser or a recording, the harder its cases are held to this.
- The cases a filing's Check proposes are held to it too.
- A check never runs another check's cases inside its own run ([Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md#check-once)).
- Each case runs once, and is shown steady by reasoning over its race sources, since repeated runs cost every branch and still miss a race that comes one run in fifty ([Building A Ticket](../tickets-workflow/building-a-ticket.md#definition-of-done)).
- Every spec line has one case and every case a line ([The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)).

## Before A Case Is Written

- The fault the case is for is planted in a scratch copy, and the cases that reach that place are played. One that turns red holds the thing already, and no new case is written. Where that one stands higher than it needs, the lower case takes its place.
- A case written before its code has no fault to plant yet. The fault is planted once the code stands, and where a lower case turns red too, the higher one goes.
- Another value, another pace or another order makes a new case only where a line of the spec tells the two apart. Where one rule holds for all values, one case tries many ([A Rule For Every Input](a-rule-for-every-input.md)).
- A case that walks a long road to one line at its end starts from a state set up for that line ([User Routes Only](user-routes-only.md)).
- The builder's report names each new case with the fault that it alone turns red on. A case with no such fault goes.

## Related

- [Test Design](test-design.md)
- [Test Design: The Pyramid](test-design-the-pyramid.md)
- [Test Design: A Test Holds A System](test-design-a-test-holds-a-system.md)
- [Test Design: A Reworked Suite Gets Smaller](test-design-a-reworked-suite-gets-smaller.md)
- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)
- [Gestures In Tests](gestures-in-tests.md)
- [Test Design: A Case Loads What It Looks At](test-design-a-case-loads-what-it-looks-at.md)
- [A Whole Is Proven By Its Parts And Their Gaps](a-whole-is-proven-by-its-parts-and-their-gaps.md)
