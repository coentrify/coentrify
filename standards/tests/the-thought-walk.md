# The Thought Walk

A simulated user's thoughts, walked step by step against the product's design before it is built or tested: each need, where the user expects its answer, and whether the design answers it there. A walk finds a blockade, a missing feature or a chore while it is still a line in a doc.

## Why

A builder knows the product and walks past the gaps a newcomer falls into, and a playtest finds them only after they are built.

## Parts

- The Two Agents - a cold user and a world that answers
- A Step - a need, an expectation and a search
- The Findings - the trace tallied by code, and each finding filed as new work
- The Calibration - a planted gap, found first

## The Two Agents

- The user is a fresh agent with no files: it knows the goals as the product states them, and only what the product has shown it so far.
- The world is a second agent that holds the design docs: what each screen shows at each moment, and what the product introduces when.
- The user asks where it looks, and the world answers only what the user would perceive there, never more.
- The design docs need that detail: a thin design gives a thin walk.

## A Step

- A thought starts from a need, such as knowing the time.
- The user names where it expects the answer, and why: a convention of the genre ([Game Flavors: Conventions](../gamedev/game-flavors-conventions.md)), or something the product introduced earlier.
- The world answers the look: found there, or not there.
- A user who does not find it tries what it already knows, such as the phone introduced a step before, and the step ends found elsewhere or missing.
- The user then acts, and the next thought follows from what it now knows.

## The Findings

The trace of every step is tallied by code, a deliberate absence passes once introduced, and each finding is filed as new work with the user's context ([The Thought Walk: Findings](the-thought-walk-findings.md)).

## The Calibration

- A walk is trusted once it has found a gap planted in a copy of the design, such as the clock taken off the screen: the trace shows the need missing at that step ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).
- The walk on the intact design then finds the clock where the user expected it.

## Related

- [The Thought Walk: Findings](the-thought-walk-findings.md)
- [Walk The User's Journey](../ui/walk-the-users-journey.md)
- [Use The Model Only For Judgment Calls](../behavior/general-working-rules.md#use-the-model-only-for-judgment-calls)
- [Build In Passes](../behavior/build-in-passes.md)
- [Playtest Files](../records/playtest-files.md)
