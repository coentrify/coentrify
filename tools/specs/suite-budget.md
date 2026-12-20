# Suite Budget

A spec for a reporter that holds a whole browser run to the time budget the project's testing doc names ([Test Design: The Browser Suite](../../standards/tests/test-design-the-browser-suite.md#the-time-budget)). Each project runs its browser suite its own way, so a project builds the reporter from this spec in its own runner.

## Where It Runs

- In the browser suite's reporter, on every run.
- A run is whole when every spec file ran, with no filter by name and no shard. A partial run is never judged.

## What It Does

- The reporter reads the budget from the testing doc, or from the one setting the doc names, for the machine it runs on, and judges a run at the budget's worker count alone. A machine with no budget of its own prints its time and is unjudged.
- A whole run past the budget fails, naming its time, the budget, Test Design and the fix: move a check down a layer, or reach a case's moment by seeded state.
- A whole run within the budget prints its time beside the budget on its last line.

## The Check

- A whole run past the budget fails, naming both times and Test Design.
- A run filtered by name, or one shard of a run, past the budget passes, unjudged.
- A whole run within the budget passes and prints both times.
