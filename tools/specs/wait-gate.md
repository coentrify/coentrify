# Wait Gate

The base script of a hook that refuses a loop that polls a process by pattern, and its spec ([Own Ports, Own Processes](../../standards/behavior/own-ports-own-processes.md#wait-on-your-own)).

## The Base Script

- `tools/scripts/wait-gate.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `PreToolUse` hook on `Bash` that runs `node node_modules/coentrify/src/tools/scripts/wait-gate.mjs`, beside the Commit Gate. The hook reads the JSON Claude Code hands it, and a refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `wait-gate` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- Before every shell command an agent runs, where the agent's app supports such a hook.
- The hook reads the command whole, what is quoted included, so a loop in a shell's `-c` script, an `eval` or a command substitution is read too.

## What It Does

- The hook refuses a `while` or `until` loop that runs `pgrep` with `-f` or `--full`, or `ps` piped into `grep`, in its condition or its body.
- The agent's app runs a command in a shell whose command line holds the whole command, so the pattern matches the loop's own shell, and the loop never ends.
- The refusal names Own Ports, Own Processes and the fix: wait for the notice the agent's app gives when the run's command exits, or loop on the run's output file, `until [ -s run.log ]; do sleep 5; done`.
- A single `pgrep -f` outside a loop passes, and so does a loop on a file test or on its input.
- A commit message that names both a loop and `pgrep -f` is refused as well, since the hook reads what is quoted. A reworded message passes.

## The Check

- `until ! pgrep -f "godot --headless"; do sleep 3; done` refuses, naming the standard and the fix.
- `while pgrep -f run-suite >/dev/null; do sleep 5; done`, `while pgrep -x -f run-suite; do sleep 5; done` and `while true; do pgrep -af run-suite || break; sleep 2; done` refuse.
- `while ps aux | grep -q run-suite; do sleep 5; done` refuses.
- The same loop in `zsh -c '...'`, in `eval "..."` and in a command substitution refuses.
- `pgrep -f vitepress`, `ps -o pid=,args= -p "$(pgrep -d, -f marker)"` and `ps aux | grep vitepress` pass.
- `until [ -s run.log ]; do sleep 5; done` and `while read -r line; do echo "$line"; done < runs.txt` pass.
- `git commit -m "fix: a while loop"` passes.
