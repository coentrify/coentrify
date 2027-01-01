# A Check Reads The Note Of A Build

A build whose files the project keeps leaves a note of what it read and what it wrote. A check that guards those files compares them with the note, in seconds, and never builds them again.

## Why

A check that builds everything again to compare it costs as much as the build, at every landing, even for a change to a few files. The builder built those files minutes before, and every small landing waits behind the check.

## The Note

- The build writes the note as its last step, so a build that fails leaves the old one.
- The note holds a hash of every file the build read and of every file it wrote, and the version of the build itself: its script, its settings and its tools (a build manifest).
- The list of what was read comes from the build as it opens each file, never from a list kept by hand.
- Each file that was made has an entry of its own, so a change to one source marks what came from it alone, and two branches seldom meet in the note.
- The note holds no time and no name of a machine, and is committed with the files.

## What The Check Asks

- Is every source as it was when the build read it? A source changed with no build after it is red.
- Is every made file as the build wrote it? One changed by hand is red, and so is one that is gone or that no entry names.
- Is the build itself the one in the note? After a change to it, its builder builds everything again before the landing.
- A red line names the file and the command that builds it.

## What A Note Cannot See

- A note trusts the build. A source the build reads and leaves out of the note changes unseen.
- The build has a small test of its own, which plays when the build changes. The test changes one source of each kind, and sees the note tell.

## In Proportion

- Where everything is built again in a few seconds, the check builds again and needs no note.
- A made file the project does not keep has nothing to guard. Such a file is built where it is used.

## The Check

- Three faults are planted: a made file changed by hand, a source changed with no build, and a made file removed. Each turns the check red and is named.
- The check is timed with as many files as the project will hold ([A Check Runs At Full Size](a-check-runs-at-full-size.md)).

## Related

- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)
- [Test Design: Quick Checks First](test-design-quick-checks-first.md)
- [The Pipeline Stands Before It Is Needed](../tooling/the-pipeline-stands-before-it-is-needed.md)
- [Landing](../../tools/specs/landing.md)
