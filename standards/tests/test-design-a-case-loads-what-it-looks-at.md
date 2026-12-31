# Test Design: A Case Loads What It Looks At

A case loads the one thing it is about and what that thing needs to work, and nothing else. The parts of one kind share one small scene. The rest of test design is in [Test Design](test-design.md).

## Why

A machine tested inside a furnished house pays for the house. Half of a six-second case can pass before its first line runs, and fifteen machines furnish fifteen houses.

## The Scene Of A Part

- A part of a game stands on a bare floor with the user, with no light, no decoration and no neighbors. A component of an app stands alone with its data, with no page around it.
- A case that needs a wall, a sink or a shelf stands that one thing.
- What the case looks at decides: a case about a shadow loads its light.
- A rule that reads data alone loads no scene ([Test Design: The Browser Suite](test-design-the-browser-suite.md#the-pyramid)).

## One Scene For A Kind

- The parts of one kind share one such scene, and one load plays the cases of every part a run asks for.
- Each case stands its own part anew, so no case rests on what another left behind ([Test Design](test-design.md#tests-must-be-independent)).
- A change to one part plays that part's cases alone ([Test Design: Picking Inside A List](test-design-picking-inside-a-list.md)).

## What The Empty Scene Leaves Open

- A part that works on a bare floor can be out of reach where it really stands. Whether the user can get to it is a line of the place, checked on the place's data where that can tell.
- One case loads the whole product, since only that shows that the product starts.

## The Check

- The scheduled full run prints for each test the seconds before its first line beside the seconds of its lines, and names each test that loads longer than it plays, the costliest first ([Suite Budget](../../tools/specs/suite-budget.md#what-a-test-loads)).
- A named test is looked at and never refused, since a small scene with one quick line also loads longer than it plays.

## Related

- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Test Design: Quick Checks First](test-design-quick-checks-first.md)
- [Godot Unit Tests Without A Scene](../godot/godot-unit-tests-without-a-scene.md)
