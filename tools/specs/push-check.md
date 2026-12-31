# Push Check

The base script of a hook that keeps the trunk pushed with `push` on `automatic`, and its spec ([A Turn's Records Land Together](../../standards/commits/a-turns-records-land-together.md)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/push-check.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/push-check.mjs`. A refusal exits 2 with its reason, and `stop_hook_active` in the JSON Claude Code hands it lets the next end through. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `push-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one.
- The hook runs only with `push` on `automatic` in `coentrify.json`. Left out, `push` is `review`.

## What It Does

- The trunk is the branch `trunk` names in `coentrify.json`, `main` when it is left out.
- In the main checkout, with the trunk checked out, the hook counts the commits the trunk holds that its upstream lacks, such as `git rev-list --count main@{upstream}..main`, and refuses the end of the turn once when there are any.
- The refusal tells the agent to push the trunk, and any tag it added, by name, to run the checks on the trunk first where they are still to run, and to mend a red trunk before it goes out ([Landing](landing.md#push)).
- A turn that goes on because a stop hook refused it is let through, so a failed push never loops.
- The hook reads local refs alone, so it costs nothing offline. A linked worktree, another branch and a trunk without an upstream pass.
- The hook judges the working tree of the session's folder, the `cwd` in the hook's input, since an app can run a worktree session's hook from the main checkout. Where the input names no folder, the hook judges its own.
- A tag gets no check, since git keeps no local record of the remote's tags.

## The Check

- With main level with its upstream, the end of a turn passes.
- With main a commit ahead, the end of a turn refuses once, and the next end passes.
- In a linked worktree, on another branch, or with main without an upstream, the end of a turn passes.
- Run from the main checkout with main a commit ahead, a linked worktree in `cwd` passes, and a folder inside the main checkout refuses.
- With `push` on `review`, the end of a turn passes.
- With `trunk` set to `dev`, a `dev` a commit ahead refuses and names `dev` and its checks, and a `main` a commit ahead passes.
