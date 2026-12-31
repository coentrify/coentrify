# Gate Commits On Exit Codes: Scripts And Hooks

A commit, a tag and a push stand in the command an agent sends, written out, and go through the repository's own hooks. The check each one waits for is in [Gate Commits On Exit Codes](gate-commits-on-exit-codes.md).

## Why

A gate judges what it can read. A commit in a script, behind a variable or past the hooks goes by unread, and seldom because anybody meant to hide it.

## In The Command

- A commit, a tag, a push and a stash are never a line in a script the agent wrote.
- A script the project keeps in git, such as its merge script, was read when it was committed, and may hold them.
- A commit that waits for something, such as a quiet machine, takes two calls: the wait in one, with a cap, and the commit in the next ([Own Ports, Own Processes: Waits](../behavior/own-ports-own-processes-waits.md)).
- A git command is written out, with no variable in the place of its name, such as `git $1`.
- A commit in the body of a condition hangs on the condition, so `if npm test; then git commit ...; fi` holds. One in a loop hangs on what stands before the loop.

## Through The Hooks

- Whatever a git hook can check stands in the repository's own hooks, since they see every commit, whatever starts it.
- No commit, merge or push skips the hooks, by `--no-verify`, by `git commit -n`, by another `core.hooksPath` or by `HUSKY=0`.
- A red hook is read, and its cause mended. A hook that is itself wrong is told to the conductor or the director, and the commit waits until the hook is mended.
- Where a rule keeps being broken by hand, the check moves into a hook or a script that refuses on its own, a project's commit hook running the hygiene suite on every commit, say ([Parallel Agents](../tooling/parallel-agents.md) lists the scripts).

## The Commit Gate

- The Commit Gate, a base script in the tools, refuses a commit, a tag or a push right after a `;`, or after a piped check anywhere before it, in the body of a loop or a condition too. A newline between test and commit is not caught, so the same rule holds there ([Commit Gate](../../tools/specs/commit-gate.md)).
- The gate also refuses a commit that skips its hooks, a git command it cannot read, and a commit in a small script file git does not hold.
- The gate helps the hooks and stands in for none of them, since a script that starts another script goes by it.

## Related

- [Verify Staging Before Committing](verify-staging-before-committing.md)
- [Main Stays Green, Work Stays Clean](main-stays-green-work-stays-clean.md)
- [Parallel Agents: Shared Hooks](../tooling/parallel-agents-shared-hooks.md)
