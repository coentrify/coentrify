# Test Design: The Pyramid

Each thing is tested once, by itself, at the lowest level that can test it. A test of a whole looks only at what the whole adds, and never tests its parts again. The rest of test design is in [Test Design](test-design.md).

## Why

An agent asked for tests writes long ones that walk the same ground in new words. Each looks thorough and none finds what a small test had missed. Together they take hours of the machine the director works on.

## The Levels

- A test holds a system, never the content that runs on it ([Test Design: A Test Holds A System](test-design-a-test-holds-a-system.md)).
- Unit: a rule, a count, a chance or a state. Most tests stand here.
- Component: the look, the place and the text of one part, alone with its data.
- Whole: what only the running product can show, such as input, what one stage hands the next, timing or sound. The fewest stand here.
- Behavior that spans layers is tested once, at the lowest level that runs those layers together.
- A suite checks only what needs checking, and is as fast as that allows.
- A line checked higher than it needs moves down, and its higher case goes ([The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)).

## The Whole Takes Its Parts As Working

- An address check has its cases, with ten wrong addresses. The case of the checkout types one good address, and looks at what the checkout does with it.
- What a whole adds is what passes between its parts, such as a finished job that ticks off a goal.
- A flow works because each of its parts works and hands the next what it asks for, so no case plays a flow from its start to its end.
- A case that a lower one already holds is never written, which a planted fault tells ([Before A Case Is Written](test-design-every-case-earns-its-run.md#before-a-case-is-written)).
- A whole that adds nothing of its own gets no case ([Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md#one-thing-per-case)).
- An old case is asked one question before it is moved, sped up, split or mended: should it stand at all? Where each thing it passes through has its own case, it goes.

## What Plays

- A change plays the cases of what it changed ([Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)).
- A change to a file everything rests on plays a short fixed list, which the testing doc names, such as that the product starts.
- No run plays every case, whether by the clock, at a story's end or at a version's close.
- The build is made once, where a version is released, and one or two checks play on it, for what only the build can show, such as a save that survives a restart, or random input ([Landing](../../tools/specs/landing.md#tag-gate)).
- A variant of a check, such as hurried input or another frame rate, plays while the thing it tests is built or changed, and has no run of its own.
- A check that makes every landing or release minutes longer is shown to the director before it is built: what it finds that nothing else does, and how long it takes. A standard, a filing or an update is never reason enough.
- A fault two parts make together, which no case holds, can then reach the director or a user. What passes between the two gets its line and its one case, never a longer test of both.

## Related

- [Test Design: A Reworked Suite Gets Smaller](test-design-a-reworked-suite-gets-smaller.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Test Design: The Browser Suite](test-design-the-browser-suite.md)
- [A Whole Is Proven By Its Parts And Their Gaps](a-whole-is-proven-by-its-parts-and-their-gaps.md)
