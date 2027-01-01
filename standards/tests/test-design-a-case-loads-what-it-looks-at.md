# Test Design: A Case Loads What It Looks At

A case loads the bare minimum it needs to test its one thing properly. Cases share a load only where that makes every one of them faster. The rest of test design is in [Test Design](test-design.md).

## Why

A machine tested inside a furnished house pays for the house. Half of a six-second case can pass before its first line runs, and fifteen machines furnish fifteen houses.

## The Scene Of A Part

- A part of a game stands on a bare floor with the user, with no light, no decoration and no neighbors. A component of an app stands alone with its data, with no page around it.
- A case that needs a wall, a sink or a shelf stands that one thing.
- What the case looks at decides: a case about a shadow loads its light.
- A rule that reads data alone loads no scene ([Test Design: The Pyramid](test-design-the-pyramid.md)).

## Sharing A Load

- A change to one part plays that part's cases alone, never those of its whole kind ([Test Design: Picking Inside A List](test-design-picking-inside-a-list.md)).
- Cases share one load only where the share is faster for every one of them. Both runs are timed: one part's cases alone, and all of them together.
- A share that makes one part's own run slower is left out, however much a run of them all gains.
- A shared scene stands only the parts the run asks for, so a changed machine is loaded alone.
- Each case stands its own part anew, so no case rests on what another left behind ([Test Design](test-design.md#tests-must-be-independent)).

## What The Empty Scene Leaves Open

- A part that works on a bare floor can be out of reach where it really stands. Whether the user can get to it is a line of the place, checked on the place's data where that can tell.
- One case loads the whole product, since only that shows that the product starts.

## A Case That Moves Into A Small Scene

- A small scene can let a broken part pass, such as a floor that carries nothing under a car that reports its speed.
- A case that moves is seen failing there again, on a planted fault of the part and one of the scene.
- A case reads what changed in the world, such as the distance covered, and never what the part says of itself.

## A Whole Product Is Loaded For A Reason

- A suite that loads the whole product names what of the whole it holds, such as that a save opens in the packed app, beside its entry in the project's list of suites. In a project with no such list, the reason stands in the suite's first comment.
- A suite with no such reason names the open ticket it leaves with.
- What another test holds is no reason ([Test Design: A Reworked Suite Gets Smaller](test-design-a-reworked-suite-gets-smaller.md)).

## The Check

- A run prints for each test it plays the seconds before its first line beside the seconds of its lines, and names each test that loads longer than it plays, the costliest first ([Suite Budget](../../tools/specs/suite-budget.md#what-a-test-loads)).
- A named test is looked at and never refused, since a small scene with one quick line also loads longer than it plays.
- A test of the suite list refuses an entry that loads the whole product and names neither a reason nor a ticket, seen red on a planted one.

## Related

- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Test Design: Quick Checks First](test-design-quick-checks-first.md)
- [Godot Unit Tests Without A Scene](../godot/godot-unit-tests-without-a-scene.md)
- [Systems Stand Apart From What Shows Them](../architecture/systems-stand-apart-from-what-shows-them.md)
