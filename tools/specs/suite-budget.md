# Suite Budget

A spec for a reporter that holds a project's browser cases to the time budget its testing doc names ([Test Design: The Browser Suite](../../standards/tests/test-design-the-browser-suite.md#the-time-budget)). Each project runs its browser suite its own way, so a project builds the reporter from this spec in its own runner.

## Where It Runs

- In the browser suite's reporter, on every run, whatever cases the run plays.
- The reporter keeps the seconds each case took last, per machine, in the repository's shared git folder, so every worktree reads the same times.
- A case the suite no longer holds leaves the record.

## What It Does

- The suite's time is the sum of the seconds each case took last on the machine. No run plays every case to find it ([Test Design: The Pyramid](../../standards/tests/test-design-the-pyramid.md#what-plays)).
- The reporter reads the budget from the testing doc, or from the one setting the doc names, for the machine it runs on. A machine with no budget of its own prints the sum and is unjudged.
- A run fails where it brings the sum up and past the budget. The failure names the sum, the budget, the costliest cases of the run, Test Design and the fix: drop a case a lower one holds, move a check down a layer, or reach a case's moment by seeded state.
- Any other run passes, and its last line prints the sum beside the budget, with the number of cases that have no time yet.
- The reporter reads the machine's load as the run starts and once a minute during it. What lies above the load the suite adds, from the testing doc, is other work ([Quiet Runner](quiet-runner.md)).
- A time taken beside other work never replaces one taken without. Where a case has no other, it is kept as open.
- A sum that passes the budget only by its open times refuses nothing. The last line says that the time is open, and never that the budget was kept.
- A machine whose own load is not in the testing doc has every time counted.

## What A Test Loads

- The reporter keeps for each test the seconds before its first line, with the scene, the page or the data it loads, beside the seconds of its lines.
- A run lists each test it played that loads longer than it plays, the costliest load first, with both times ([Test Design: A Case Loads What It Looks At](../../standards/tests/test-design-a-case-loads-what-it-looks-at.md)). A load that several tests share is counted once and listed with their number.
- The list refuses nothing.

## The Check

- With a budget of 60 seconds and cases that took 50, a run that adds a case of 15 fails, naming 65, 60 and Test Design.
- A run that plays one old case at its old time passes with the sum past the budget, and prints both.
- A run that makes an old case quicker passes, and the sum comes down.
- The case of 15 seconds beside a program that keeps cores busy passes, and the last line says the time is open. The same run fails with the program stopped.
- The same run beside other work, with one failed case, fails.
- A case taken out of the suite leaves the sum at the next run.
- Of a test with 3 seconds of loading and 2 of lines, and one with 1 and 2, a run lists the first alone, with both times, and passes. Two tests that share one load are listed as one, with their number.
