# Run Hooks

The base script that runs several Claude Code hooks for one event inside a single Node process, reading standard input once, and its spec ([Thin Wrappers In CI And Hooks](../../standards/scripts/thin-wrappers-in-ci-and-hooks.md)).

## The Base Script

- `tools/scripts/run-hooks.mjs` in the installed package is the dispatcher. A project wires one hook entry per event and matcher in `.claude/settings.json` that runs `node node_modules/coentrify/src/tools/scripts/run-hooks.mjs <hook1> <hook2> ...`.
- Each argument names a hook script and any flags of its own, such as `commit-gate.mjs`, `"room.mjs --hook"` or `scripts/my-hook.mjs`.
- An update brings every change to the dispatcher and to the coentrify hooks it runs.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- Standard input is read once and shared with every hook in the run through `hookInput()` in `as-hook.mjs` and the `COENTRIFY_HOOK_INPUT` environment variable.
- A path that exists relative to the project root runs from there, so a project's own hooks join the same Node process. A bare script name runs from coentrify's `tools/scripts` folder.
- Each hook receives its own arguments in `process.argv`, and the working directory is restored after each hook.
- The first hook that exits non-zero, such as exit 2 on a refusal, stops the run at once with that exit code, and later hooks do not run.
- Calling the script with no hooks, or naming a script that does not exist, prints a clear message and exits 2.

## The Check

- Two passing hooks (`commit-gate.mjs` and `wait-gate.mjs`) run in one process on a clean command and exit 0.
- When the first hook refuses with exit 2, the run stops with exit 2 and a later hook does not run.
- A hook spec with flags, such as `"room.mjs --hook"`, passes its flags to the hook.
- A project-local hook script reads the shared JSON from `COENTRIFY_HOOK_INPUT` in the same process.
- Calling `run-hooks.mjs` with no arguments or an unknown script exits 2.
