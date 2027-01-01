# Trunk Guard

The base script of two git hooks that keep the main checkout on the trunk while agents work in worktrees, and its spec ([Parallel Agents: The Main Checkout](../../standards/tooling/parallel-agents-the-main-checkout.md)).

## The Base Script

- `tools/scripts/trunk-guard.mjs` in the installed package is the guard. A project whose main checkout stays on the trunk calls it from two hooks, in the folder `core.hooksPath` names:
  - `post-checkout` runs `node node_modules/coentrify/src/tools/scripts/trunk-guard.mjs post-checkout "$@"`.
  - `pre-rebase` runs `node node_modules/coentrify/src/tools/scripts/trunk-guard.mjs pre-rebase "$@"`.
- The call is the last line of its hook, or the hook ends with its exit code, since git hands that code on.
- A project where people switch branches in the main checkout leaves the guard out.
- A project that needs a guard of its own marks `trunk-guard` as `customized` under `checks` in `coentrify.json`.
- The cases under The Check run against the base script in coentrify's own tests, as hooks of a real repository.

## What It Does

- Git has no hook before a checkout. So the guard takes a switch off the trunk back right after it, and exits 1. Git gives that code to the checkout, and a script that stops at a failure stops there.
- An open change in the main checkout rides along both ways and stays.
- A new branch the command made stays, and the message names `git worktree add` for it.
- A rebase that names another branch is refused before it moves anything.
- Git runs no hook before a rebase that has nothing to do, and switches all the same. The guard takes that one back as well, though git then reports no failure.
- The trunk's own pull or rebase runs through, since the guard reads off the log of HEAD what moved it.
- A linked worktree switches as it likes, and so does a checkout that stands off the trunk already.
- `COENTRIFY_OFF_TRUNK=1` before a command lets one switch through.
- A bisect moves the checkout from commit to commit, so it runs in a worktree.

## The Check

- `git checkout free && echo went on` in the main checkout fails, prints no `went on`, and leaves the checkout on main with its open change.
- A new branch, a detached commit and `git switch` are taken back too, and the new branch stands.
- A worktree switches, rebases and is made with no word from the guard.
- `git rebase main free` leaves the main checkout on main, for a branch level with main, behind it and ahead of it.
- A rebase of main onto its upstream runs through, with and without a commit of its own, by either of git's two ways to rebase.
- A switch under `COENTRIFY_OFF_TRUNK=1` goes through, and the way back asks nothing.
- A checkout of a file asks nothing, and the trunk is the one `coentrify.json` names.

## Related

- [Hook Scripts Check](hook-scripts-check.md)
- [Commit Gate](commit-gate.md)
- [Landing](landing.md)
