# Parallel Agents: Shared Hooks

Every worktree of a repository runs the git hooks of its main checkout, so a fresh worktree is checked like any other. The rest of the worktrees is in [Parallel Agents](parallel-agents.md#worktrees).

## Why

A worktree without hooks lets every commit through. With shared ones a new hook line reaches every branch at once, and a branch that lacks the script it calls fails without a word, so its builder looks for the fault in the wrong place.

## How To Apply

- `core.hooksPath` names the hooks folder of the main checkout as an absolute path, set once per clone. Git reads a relative path inside each worktree, so a branch would run the older hooks of its own.
- A new hook line and the script it calls land in one commit.
- A branch that lacks the script gets it by a rebase onto main, never by a copy in its own commit.
- The change at hand waits in a patch in the agent's scratch folder meanwhile, since a rebase needs a clean tree.
- The Hook Scripts Check, a base script in the tools, is the first step of each hook. The check names the scripts the branch lacks and the commands that bring them ([Hook Scripts Check](../../tools/specs/hook-scripts-check.md)).

## Related

- [Parallel Agents: The Main Checkout](parallel-agents-the-main-checkout.md)
- [Parallel Agents](parallel-agents.md)
- [Gate Commits On Exit Codes: Scripts And Hooks](../commits/gate-commits-on-exit-codes-scripts-and-hooks.md)
