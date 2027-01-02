# Test Design: Run What A Change Reaches

How a change runs only the checks it reaches, each case once. No run plays every case, on a schedule or at a version's close ([Test Design: The Pyramid](test-design-the-pyramid.md#what-plays)). The rest of test design is in [Test Design](test-design.md).

## Why

Builders working at once wait on slow checks that start the whole product, such as an engine, a browser or a device. A builder who runs every check that might touch a change, a long check that runs a shorter one's cases again, and a rebase that reruns what main's new change never touched each spend that wait for nothing.

## Parts

- Check Once - no check runs another check's cases
- The Pick - the checks a change's files reach
- A Rebase - a pass carried where main's change reaches nothing

## Check Once

- A check never runs another check's cases inside its own run, such as a whole-product check that calls the unit suite first.
- A check never builds again what its builder has just built, and reads the note of that build ([A Check Reads The Note Of A Build](a-check-reads-the-note-of-a-build.md)).
- A copy is removed, and its removal names the check that still holds its fact.

## The Pick

- A script picks the checks a change reaches from its files, by the reference graph of each check's start files, such as a runner's import graph ([Landing](../../tools/specs/landing.md#main-checks)).
- A file no check's graph reaches runs the checks nearest it, such as those of its folder.
- A change to a file everything rests on, such as the app's shell or the runner's config, plays the short fixed list of the testing doc beside its own checks.
- A break the pick left out teaches the pick that pair ([A Miss Teaches The Pick](test-design-a-miss-teaches-the-pick.md)).
- A builder runs the pick, the same list a landing runs, never every check that might touch the change.
- A new or changed pick is run over the last few dozen landings, read from git, before it is accepted. The report says how many landings picked everything, which file made them, and how long the pick took.
- A picker audit flags any non-hub source file whose static reach spikes past the project's cap, so the shared helper is split or moved to the short fixed list before it slows down every landing.
- A registry test fails on a check the pick cannot name, so no check falls outside the picking.
- The pick judges what changed inside a file before it follows the file's references ([Test Design: Picking Inside A File](test-design-picking-inside-a-file.md)), and a list by its entries ([Test Design: Picking Inside A List](test-design-picking-inside-a-list.md)).

## A Rebase

- A pass recorded on one tree holds on another when the difference between the two trees picks no run of that check.
- A rebase then reruns only what main's new change reaches, and a change on main that touched none of a branch's checks costs it nothing.
- A branch whose change meets main's at no file and no slow check needs no rebase at all, and lands as it is ([Landing](../../tools/specs/landing.md#merge)).

## Related

- [Test Design](test-design.md)
- [Test Design: The Pyramid](test-design-the-pyramid.md)
- [Test Design: Quick Checks First](test-design-quick-checks-first.md)
- [Test Design: A Miss Teaches The Pick](test-design-a-miss-teaches-the-pick.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Parallel Agents](../tooling/parallel-agents.md)
- [Landing](../../tools/specs/landing.md)
