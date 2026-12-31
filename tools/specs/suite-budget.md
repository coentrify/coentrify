# Suite Budget

A spec for a reporter that holds a whole browser run to the time budget the project's testing doc names ([Test Design: The Browser Suite](../../standards/tests/test-design-the-browser-suite.md#the-time-budget)). Each project runs its browser suite its own way, so a project builds the reporter from this spec in its own runner.

## Where It Runs

- In the browser suite's reporter, on every run.
- A run is whole when every spec file ran, with no filter by name and no shard. A partial run is never judged.

## What It Does

- The reporter reads the budget from the testing doc, or from the one setting the doc names, for the machine it runs on, and judges a run at the budget's worker count alone. A machine with no budget of its own prints its time and is unjudged.
- The reporter reads the machine's load as the run starts and once a minute during it. What lies above the load the suite adds, from the testing doc, is other work ([Quiet Runner](quiet-runner.md)).
- A whole run past the budget beside other work passes when its cases do. The run's last line says that the time is open, with the time, the budget and the other load, and never that the budget was kept.
- An open time is settled by the full run on main, which judges the time in any case and names any other load it found ([Landing](landing.md#full-run)).
- A machine whose own load is not in the testing doc has every run judged.
- Any other whole run past the budget fails, naming its time, the budget, Test Design and the fix: move a check down a layer, or reach a case's moment by seeded state.
- A whole run within the budget prints its time beside the budget on its last line.

## What A Test Loads

- The reporter keeps for each test the seconds before its first line, with the scene, the page or the data it loads, beside the seconds of its lines.
- The full run on main lists each test that loads longer than it plays, the costliest load first, with both times ([Test Design: A Case Loads What It Looks At](../../standards/tests/test-design-a-case-loads-what-it-looks-at.md)). A load that several tests share is counted once and listed with their number.
- The list refuses nothing.

## The Check

- A whole run past the budget fails, naming both times and Test Design.
- The same run with another program keeping cores busy passes its cases, and its last line says the time is open. The same run fails with the program stopped.
- The same run beside other work, with one failed case, fails.
- A full run on main past the budget fails, whatever the load beside it.
- A run filtered by name, or one shard of a run, past the budget passes, unjudged.
- A whole run within the budget passes and prints both times.
- Of a test with 3 seconds of loading and 2 of lines, and one with 1 and 2, the full run lists the first alone, with both times, and passes. Two tests that share one load are listed as one, with their number.
