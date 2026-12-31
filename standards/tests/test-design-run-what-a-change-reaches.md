# Test Design: Run What A Change Reaches

How a change runs only the checks it reaches, each case once, with a full run on a schedule under the picking. The rest of test design is in [Test Design](test-design.md).

## Why

Builders working at once wait on slow checks that start the whole product, such as an engine, a browser or a device. A builder who runs every check that might touch a change, a long check that runs a shorter one's cases again, and a rebase that reruns what main's new change never touched each spend that wait for nothing.

## Parts

- The Pyramid - each fact at the lowest level that can check it
- Check Once - no check runs another check's cases
- The Pick - the checks a change's files reach
- A Rebase - a pass carried where main's change reaches nothing
- The Full Run - on `whole`, every check on main, on a schedule

## The Pyramid

- The checks stand in unit, integration and whole-product levels ([Test Design: The Browser Suite](test-design-the-browser-suite.md#the-pyramid)).
- A fact is checked at the lowest level that can check it, and a fact a lower check can hold moves down ([The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)).

## Check Once

- A check never runs another check's cases inside its own run, such as a whole-product check that calls the unit suite first.
- A copy is removed, and its removal names the check that still holds its fact.

## The Pick

- A script picks the checks a change reaches from its files, by the reference graph of each check's start files, such as a runner's import graph ([Landing](../../tools/specs/landing.md#main-checks)).
- A file no check's graph reaches runs the checks nearest it, such as those of its folder.
- A change to a file everything rests on, such as the app's shell or the runner's config, runs the whole-product checks.
- A builder runs the pick, the same list a landing runs, never every check that might touch the change.
- A new or changed pick is run over the last few dozen landings, read from git, before it is accepted. The report says how many landings picked everything, which file made them, and how long the pick took.
- A registry test fails on a check the pick cannot name, so no check falls outside the picking.
- The pick judges what changed inside a file before it follows the file's references ([Test Design: Picking Inside A File](test-design-picking-inside-a-file.md)), and a list by its entries ([Test Design: Picking Inside A List](test-design-picking-inside-a-list.md)).

## A Rebase

- A pass recorded on one tree holds on another when the difference between the two trees picks no run of that check.
- A rebase then reruns only what main's new change reaches, and a change on main that touched none of a branch's checks costs it nothing.
- A branch whose change meets main's at no file and no slow check needs no rebase at all, and lands as it is ([Landing](../../tools/specs/landing.md#merge)).

## The Full Run

- Where `testing` is `whole`, every check runs on main's last commit on a schedule of its own, the net under the picking. A project on `own` has no full run ([Test Design: How Much Is Tested](test-design-how-much-is-tested.md)).
- A check that fails there is filed as a bug at once, once, and never a second time while the first stays open.
- A break the pick left out teaches the pick that pair ([A Miss Teaches The Pick](test-design-a-miss-teaches-the-pick.md)).

## Related

- [Test Design](test-design.md)
- [Test Design: Quick Checks First](test-design-quick-checks-first.md)
- [Test Design: A Miss Teaches The Pick](test-design-a-miss-teaches-the-pick.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Parallel Agents](../tooling/parallel-agents.md)
- [Landing](../../tools/specs/landing.md)
