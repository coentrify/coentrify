# Conductor Gate

The base script of a hook that keeps the main session's hands off the product, and its spec ([The Conductor](../../standards/tickets-workflow/the-conductor.md#what-it-does)). Each app edits files its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/conductor-gate.mjs` in the installed package is the hook for Claude Code. A project on the tickets workflow wires it in `.claude/settings.json` as a `PreToolUse` hook on the matcher `Write|Edit|MultiEdit|NotebookEdit` that runs `node node_modules/coentrify/src/tools/scripts/conductor-gate.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `conductor-gate` as `customized` under `checks` in `coentrify.json`.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- The hook refuses a call that writes a file of the product in the main checkout while the trunk is checked out there. The refusal names the file, The Conductor and the way on: a ticket, and a builder in a worktree.
- The docs, the standards, any path that opens with a dot, a file git ignores, `coentrify.json`, `CLAUDE.md`, `AGENTS.md`, `package.json` and `package-lock.json` pass, since the conductor keeps those.
- A worktree and any other branch pass, so a builder, a prototype and an update of coentrify work as they do.
- A subagent passes, by the `agent_id` Claude Code gives its calls.
- The trunk and the folders are the ones `coentrify.json` names, read in the checkout the file lies in. Another workflow passes.
- A shell command that writes a file passes, since the hook reads the file tools alone.

## The Check

- An Edit, a Write of a new file and a NotebookEdit under `src/` refuse in the main checkout on the trunk.
- A ticket, a standard, `.claude/settings.json`, a git hook, the files the conductor keeps, an ignored file and a file outside the project pass.
- A file of a worktree passes, also where the worktree holds the trunk, and the main checkout's file reached from a worktree refuses.
- A subagent's call and a branch in the main checkout pass.
- A project whose trunk is `dev` is held on `dev` and never on `main`.
- The matcher takes the four file tools that write, and none of `Read`, `Bash` and `Grep`.

## Related

- [Ready Work Gate](ready-work-gate.md)
- [Memory Gate](memory-gate.md)
