# Log Alone Check

The base script of a hook that refuses a commit holding the request log alone, and its spec ([A Turn's Records Land Together](../../standards/commits/a-turns-records-land-together.md)).

## The Base Script

- `tools/scripts/log-alone-check.mjs` in the installed package is the check. A project's commit-msg hook runs `node node_modules/coentrify/src/tools/scripts/log-alone-check.mjs "$1"` with the message file git hands it, so an update brings every change to the check.
- A project that needs a check of its own marks `log-alone-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- As the commit-msg hook, on every commit.
- The hook reads the staged paths, a deleted one included, and refuses with a message that names the pages, the standard and the fix.

## What It Does

- The hook refuses a commit whose staged paths are all pages of the request log, under `records/log` in the docs folder `coentrify.json` names.
- The fix is to unstage the entry and commit it with the turn's next record or change.
- The refusal adds that a brief or a ticket in a worktree can cite the entry while it stays open, since the Anchor Check reads the main checkout's log too ([Anchor Check](anchor-check.md)). So no commit of the log alone is needed for a link.
- A commit that stages nothing passes.
- A project on the flow passes, since the director's words are committed at once there ([A Fact Is Written Once](../../standards/flow/a-fact-is-written-once.md#three-commits)).
- A merge passes, read by the subject git writes for it or by a merge in progress.
- A project whose `records` in `coentrify.json` lists no `activity` passes, since its day's close may have nothing else to commit the log with. A project that leaves `records` out is checked.

## The Check

- A commit of one log page alone refuses, naming the page, the standard and the fix, and that the entry can be cited while it is open.
- A commit of two log pages alone refuses, and so does one that deletes a log page alone.
- A log page committed with an activity page, or with a change of code, passes.
- A commit with no log page, and one that stages nothing, pass.
- A merge passes, by its subject and with a merge in progress.
- With `records` set to `["log", "changelog"]`, a commit of the log alone passes.
- With the docs folder set to `wiki`, a commit of `wiki/records/log` alone refuses.
