# The Thought Walk: Findings

How a thought walk's steps become findings: a trace counted by code, a deliberate absence held to its introduction, and each finding filed as new work. The rest of the walk is in [The Thought Walk](the-thought-walk.md).

## Why

A model is never trusted to count, and a finding that reaches no work changes nothing.

## Parts

- The Trace - one line per step, tallied by code
- A Deliberate Absence - marked in the design, and introduced
- The Findings - filed as new work, with the user's context

## The Trace

- Every step is one line of a trace, in `docs/records/walks/`, in the shape of the Walk Tally's spec.
- The Walk Tally, a base script in the tools, reads the trace and counts what the model is never trusted to count: the steps a goal took and how often the same act repeats.
- The Walk Tally lists each finding: a missing need, a need found away from where it was expected, a deliberate absence not introduced, a goal past its step limit and an act repeated past its limit.
- A repeated act is a candidate for automation, a loop of its own on top of the one the user plays.

## A Deliberate Absence

- A choice that leaves a convention out, such as a game about time with only physical clocks, is marked as deliberate in the design.
- The world answers a look for it with the choice and whether the user has met it yet.
- A deliberate absence passes once the product has introduced it, and is a finding until it has.

## The Findings

- A finding is a judgment for the project, never a failure: the walk proposes, and the design decides.
- A missing need is filed as new work through the project's workflow with the user's context: the goal, the need and where the user looked, so a feature emerges from it.
- The walk's report stands beside its trace, the findings in the Walk Tally's words.

## Related

- [The Thought Walk](the-thought-walk.md)
- [Use The Model Only For Judgment Calls](../behavior/general-working-rules.md#use-the-model-only-for-judgment-calls)
