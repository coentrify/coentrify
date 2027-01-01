# A Check Runs At Full Size

Whatever others wait for is tried once in a project as large as the largest one it will meet, against a time limit, before it ships: a hook, a script, a page or a query.

## Why

A test project holds three records, so everything in it is quick. The same code that takes a tenth of a second there can take minutes among hundreds of branches or thousands of records, and the first to find out is a user. A check that slow is switched off, and then guards nothing.

## How To Apply

- Before the build one question is asked: what does this grow with? Records, files, branches, pages, days of history and the length of a session are the usual answers.
- One grown example is built by code, in seconds, and shared by every test that needs it. Each count in it is what the largest real project holds, or a guess written beside it.
- Everything others wait for runs in the grown example, each with a limit in seconds. A run past the limit is cut off and fails.
- The limit is wide enough for a loaded machine. The example is made large enough that a slow design misses the limit by far.
- The list of what runs there is checked against what exists, so a new script or page is timed, or says why it is not.
- The answer is checked beside the time, since a script that stops early is quick as well.
- A slow run that cannot be avoided says what it is doing, so nobody takes it for one that hangs.

## A Limit Somebody Else Set

- A text that code builds for a service outside, such as the description of a pull request, a message or a store page, is tried at the largest size it can reach, against the limit that service names.
- Past the limit, the least important list is cut first, and the text says how many it left out.
- The size is checked before the long work starts. A service that refuses the text at the end undoes every check before it.

## The Usual Cause

- A call per item, such as a query per record or a git command per file, is the usual cause (N+1 query). One call per item within another loop is worse, since the two counts multiply.
- The cure is one call that reads everything, then work in memory.
- A check that builds again what it only has to compare is another cause ([A Check Reads The Note Of A Build](a-check-reads-the-note-of-a-build.md)).
- A slow place is seldom alone. Once one is found, each sibling is timed the same way in the same turn.

## In Proportion

- A script one person runs by hand once a month needs none of it.
- What cannot grow, such as a settings file, needs none either.

## Related

- [A Wait Has A Limit](../ui/a-wait-has-a-limit.md)
- [Always Make No Mistakes](../behavior/always-make-no-mistakes.md)
- [Realistic Test Data Variance](realistic-test-data-variance.md)
- [Shift Left](../behavior/shift-left.md)
- [Test Design](test-design.md)
