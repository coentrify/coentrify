# Test Design: Quick Checks First

A run of picked checks plays the quick ones first, by the seconds each took last time, so a small fault shows within seconds. Which checks a run picks is in [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md).

## Why

A run that starts with its longest check ends soonest when everything passes. When something small is broken, minutes go by before the three-second check that would have said so.

## The Order

- The order is read off the time each check took last on this machine, never off its level. A unit check can take longer than a whole-product one, and would hold up everything behind it.
- A check is quick up to ten seconds, or the figure the testing doc states. One with no time yet counts as long.
- The quick ones play first, side by side. The long ones start once every quick one passed, the longest first, as many at once as the machine holds.
- A runner that compiles or plays several deterministic unit modules runs them in parallel and caches each module's pass in the shared git folder by the hash of its inputs (build flags, source and test bytes), so untouched modules skip recompiling and replaying.

## A Check That Reads Another's Output

- A check that reads what another check of the run makes, such as one that measures a built bundle, plays after its maker, whatever the seconds of each.
- Each check names what it reads of another once, beside the list of the checks.
- A red maker leaves its reader out, and the report names both.
- A maker that passed on the same tree before plays again where its output is missing, as in a fresh worktree.

## A Red Check

- A red check starts no further one. What plays already plays to its end, since its verdict still counts.
- A check that failed beside others runs again alone before anything new starts, and that verdict decides ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- The report names each check that did not play. Such a check has neither passed nor failed.

## The Check

- A run holds a unit check of 3 seconds, a unit check of 90 and a whole-product check of 60. The first plays alone, and the other two start together after it.
- With the first one red, neither of the others starts, and the report names both.
- A check of 90 seconds writes a file and one of 2 seconds reads it. The reader plays after the writer, and is left out and named once the writer is red.

## Related

- [Test Design: A Case Loads What It Looks At](test-design-a-case-loads-what-it-looks-at.md)
- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)
- [Landing](../../tools/specs/landing.md#main-checks)
- [Shift Left](../behavior/shift-left.md)
