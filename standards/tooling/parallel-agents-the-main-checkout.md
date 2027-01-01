# Parallel Agents: The Main Checkout

Where agents work in worktrees, the main checkout stays on the trunk, and nothing an agent runs switches it. The rest of the worktrees is in [Parallel Agents](parallel-agents.md#worktrees).

## Why

A script started in the background opens in the main checkout, whatever folder its agent works in. A `git checkout` in it then moves the folder everybody lands from, and the next commit of the docs goes onto some builder's branch.

## A Script Names Its Folder

- A script an agent writes opens with its own folder, and stops where that fails: `cd <worktree> || exit 1`.
- A command that runs in the background names its folder in the same way, since its shell may open elsewhere.
- A script with a git command in it stops at the first failure, by `set -e` or `&&` between the steps.

## The Main Checkout Refuses

- Git's own hooks hold the rule, since they see what a script does. A gate on the command line sees the script's name alone.
- The Trunk Guard, a base script in the tools, takes a switch off the trunk back at once, and refuses a rebase that would switch ([Trunk Guard](../../tools/specs/trunk-guard.md)).
- Whoever means to switch the main checkout says so in the command, and is the only one at work in it.

## Related

- [Parallel Agents](parallel-agents.md)
- [Parallel Agents: Shared Hooks](parallel-agents-shared-hooks.md)
- [Branching](../git/branching.md)
