# Gate Commits On Exit Codes

A commit, a tag, a push, a landing or a "done" claim is gated on the exit code of the check itself, never on its printed output.

## Why

Only the exit code tells whether a check passed.

## How To Apply

- Only `&&` stands between the exit-code test and the commit or the tag: no `;`, no `echo "exit $?"`, no edit on the line before that can fail without stopping what follows.
- A commit never goes out in one batch of tool calls with the add, the edit or the check it rests on, since nobody has read their results yet. Either `&&` joins them in one command, or the commit is a call of its own. The Commit Gate, a base script in the tools, refuses such a commit.
- Never pipe a check into `grep`, `tail` or `head` before deciding on it, background runs included. Redirect to a file, save `$?`, then read the file. The shape that works: `npm run test:hygiene >check.log 2>&1; rc=$?; [ $rc -eq 0 ] && git commit ...` (never `status` as the variable, zsh holds it read only).
- A filtered check that prints nothing is not a pass. Read the check's exit code or its raw tail first.
- A run is never judged by counting the lines of its output, its failure lines included. A run can fail with no failure line, from an error an engine prints at its exit, say.
- A runner keeps a check's exit code true to its output: a run whose output holds a failed requirement's line fails, whatever the engine's own exit code, so the exit code stays the one thing read.
- Re-read the last check's output before committing, even when it was green by construction. A script whose last line is its verdict, such as the main checks' `passed: all <n> checks`, needs that line alone, read in the run's own output.
- A pipe returns the exit code of its last command, so `build | grep ERROR && git commit` and `suite | tail -30` report green while the check failed. A `;` or an `echo $?` between test and commit, or test and push, runs the second whatever the first said. Each of these shapes has landed broken work, even with this rule loaded.
- A suite that gates a commit or a landing ends when nothing in it moves for its idle time, a little past its case limit, with exit code 1, naming the cases running and ending every process the run started. A case blocked in a synchronous call stops the runner's own case limit with it, and such a gate can wait for hours. The Suite Watch, a base script in the tools, is the watch for vitest.
- Such a suite also has a limit on its output, well past the largest log of a run that passes, since a case that prints in a loop is never idle and fills the memory. Past the limit the run ends as red, and names the case, the limit and the lines repeated most. A check that runs another has the higher limit, so the one that can name the case ends first.
- A commit, a tag and a push stand in the command itself, never in a script the agent wrote, and never skip the repository's hooks ([Gate Commits On Exit Codes: Scripts And Hooks](gate-commits-on-exit-codes-scripts-and-hooks.md)).

## Related

- [Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)
- [Verify Staging Before Committing](verify-staging-before-committing.md)
