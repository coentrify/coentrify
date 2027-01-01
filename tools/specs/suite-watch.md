# Suite Watch

The base scripts of a vitest reporter that ends a run in which nothing moves for its idle time, as hung, or whose cases print past a limit, and its spec ([Gate Commits On Exit Codes](../../standards/commits/gate-commits-on-exit-codes.md)).

## The Base Scripts

- `tools/scripts/suite-watch.mjs` in the installed package is the reporter, and `tools/scripts/suite-watch-setup.mjs` its setup file. A project's vitest config for every suite that gates a commit or a landing names both: `reporters: ['default', 'node_modules/coentrify/src/tools/scripts/suite-watch.mjs']` and `setupFiles: ['node_modules/coentrify/src/tools/scripts/suite-watch-setup.mjs']`. An update brings every change to both.
- A project on another runner builds the watch from this spec, and a project that needs a watch of its own marks `suite-watch` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base scripts.
- The cases under The Check run against the base scripts in coentrify's own tests.

## Where It Runs

- In the runner's main process, which stays free while a worker blocks inside a synchronous call, such as a child process waiting on input it never gets. The runner's own case limit is a timer in that worker, so it never fires.

## What It Does

- Every report from the workers resets the watch: a file collected, a case's or a hook's start or end, and a line a case prints.
- The watch hears them through the reporter hooks vitest has held since 3.2, such as `onTestCaseResult` and `onTestRunEnd`, so it works on vitest 3.2 and later.
- The idle time is the run's case limit or hook limit, the longer, and ten seconds. `COENTRIFY_SUITE_IDLE` sets it in seconds for one run.
- A blocked worker never reports the start of its case, so the setup file writes the case each worker is about to run to a file of its own, synchronously, before the case's body, in a folder the watch names for the run.
- At its idle time the watch prints the cases those files hold, each with its file and the groups around it, ends every process under the workers, and ends the run with exit code 1. Whatever still stands under the run a moment later ends too.
- A run whose cases print more than 8 MB ends at once with exit code 1. `COENTRIFY_SUITE_OUTPUT` sets the megabytes for one run. A case that prints in a loop is never idle, and the runner keeps what it prints in memory until it breaks.
- At that limit the watch names the case that printed the most, and the lines repeated most with their counts. What came before stays in the log.
- A run that ends on its own leaves no folder behind.
- In a browser run the setup file does nothing, since node's modules do not load there, so one config line serves node and browser projects alike.

## The Check

- A case that blocks in `spawnSync('sleep', ['600'])`, with an idle time of 3 seconds, ends the run within seconds, with exit code 1, naming `lamp.test.mjs > lamp > waits on input`, and no `sleep 600` stays.
- A suite of four cases of a second and a half each, with an idle time of 3 seconds, passes with no word from the watch.
- A failing case fails the run with exit code 1, with no word from the watch.
- A case that prints one line in an endless loop, with a limit of 0.02 MB, ends the run with exit code 1, naming `lamp.test.mjs > lamp > never stops` and the line with its count. A suite that prints 200 short lines passes with no word.
- A run in a browser, the setup file named, passes.
