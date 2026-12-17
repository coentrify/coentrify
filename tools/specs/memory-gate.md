# Memory Gate

The base script of a hook that keeps the project's knowledge out of the harness's own memory folder, and its spec ([General Working Rules](../../standards/behavior/general-working-rules.md#the-repository-holds-the-projects-knowledge)). Each app keeps its memory its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/memory-gate.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `PreToolUse` hook on the matcher `Write|Edit|MultiEdit|NotebookEdit` that runs `node node_modules/coentrify/src/tools/scripts/memory-gate.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `memory-gate` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- Before every call of a file tool that writes, where the agent's app supports such a hook.
- A shell command that writes into the folder passes, since the tool's input names no path.

## What It Does

- A note in the memory folder reaches one tool on one machine, and the director can neither read nor veto it.
- The hook refuses a call whose `file_path` or `notebook_path` lies in a memory folder of Claude Code, a `memory` folder under `.claude/projects/<project>/`, with either kind of slash.
- The refusal names General Working Rules and points the knowledge to the repository: a rule into the standards by healing, and a fact into the page or the ticket it belongs on.

## The Check

- A Write of `/home/lamp/.claude/projects/-home-lamp-app/memory/feedback.md` refuses, naming General Working Rules, the repository and healing.
- An Edit of `MEMORY.md` in the folder, a NotebookEdit of a notebook in it and a Write of the folder on a Windows path refuse.
- A Write in the project, of a transcript beside the folder, into a `memory` folder of the project, and into a folder named `memoryless`, pass.
- The matcher takes `Write`, `Edit`, `MultiEdit` and `NotebookEdit`, and none of `Read`, `Bash`, `Grep` and `WebFetch`.
