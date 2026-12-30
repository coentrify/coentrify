# Wait Gate

The base script of a hook that refuses a wait that never ends, a loop that polls a process by pattern or waits on a file with no cap, and its spec ([Own Ports, Own Processes: Waits](../../standards/behavior/own-ports-own-processes-waits.md)).

## The Base Script

- `tools/scripts/wait-gate.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `PreToolUse` hook on `Bash` that runs `node node_modules/coentrify/src/tools/scripts/wait-gate.mjs`, beside the Commit Gate. The hook reads the JSON Claude Code hands it, and a refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `wait-gate` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- Before every shell command an agent runs, where the agent's app supports such a hook.
- The hook reads the command whole, what is quoted included, so a loop in a shell's `-c` script, an `eval` or a command substitution is read too.
- A heredoc's text is left out, since it is a page's prose, unless the line that opens the heredoc names a shell, before the heredoc or after it, such as `cat <<'EOF' | sh`, which runs the text.
- Two angle brackets in quotes, a comment or arithmetic open no heredoc. A command substitution inside double quotes is read unquoted, as the shell reads it, so a heredoc it opens is found.

## What It Does

- The hook refuses a `while` or `until` loop that runs `pgrep` with `-f` or `--full`, or `ps` piped into `grep`, in its condition or its body.
- The agent's app runs a command in a shell whose command line holds the whole command, so the pattern matches the loop's own shell, and the loop never ends.
- The refusal names Own Ports, Own Processes: Waits and the fix: wait for the notice the agent's app gives when the run's command exits, or loop on the run's output file with a cap, `timeout 600 sh -c 'until [ -s run.log ]; do sleep 5; done'`.
- The hook also refuses a `while` or `until` loop that waits on a file, with `grep -q` or a test such as `[ -s run.log ]`, and holds no cap: a `timeout`, a counter or a deadline. A line the run never prints keeps such a loop waiting for hours.
- The refusal names the fix: give the wait a cap, `timeout 600 sh -c 'until [ -s run.log ]; do sleep 5; done'`, or wait for the notice the agent's app gives when the run's command exits.
- A `while` loop on a `read`, with `IFS=` before it or without, ends with its input, so a quiet grep or a file test in its body is no wait. A loop inside that body which waits on a file is one, and so is a `read` that `tail -f` feeds.
- A single `pgrep -f` outside a loop passes, and so do a capped wait on a file and a loop on its input.
- A commit message that names both a loop and `pgrep -f` is refused as well, since the hook reads what is quoted. A reworded message passes.

## The Check

- `until ! pgrep -f "godot --headless"; do sleep 3; done` refuses, naming the standard and the fix.
- `while pgrep -f run-suite >/dev/null; do sleep 5; done`, `while pgrep -x -f run-suite; do sleep 5; done` and `while true; do pgrep -af run-suite || break; sleep 2; done` refuse.
- `while ps aux | grep -q run-suite; do sleep 5; done` refuses.
- The same loop in `zsh -c '...'`, in `eval "..."` and in a command substitution refuses.
- `pgrep -f vitepress`, `ps -o pid=,args= -p "$(pgrep -d, -f marker)"` and `ps aux | grep vitepress` pass.
- `until grep -q "scene done" run.log; do sleep 5; done`, `until [ -s run.log ]; do sleep 5; done` and the same wait in `zsh -c '...'` refuse, naming the cap.
- `timeout 600 sh -c 'until [ -s run.log ]; do sleep 5; done'`, a wait with a counter, `[ $i -ge 120 ]`, a wait with a deadline on `$SECONDS`, and `while read -r line; do echo "$line"; done < runs.txt` pass.
- `git ls-files | while read -r page; do grep -q Related "$page" || echo "$page"; done` passes, and so does `while IFS= read -r page; do [ -s "$page" ] || echo "$page"; done < pages.txt`.
- `while read -r log; do until grep -q ready "$log"; do sleep 5; done; done < logs.txt` refuses, and so does `tail -f run.log | while read -r line; do echo "$line" | grep -q ready && break; done`.
- `git commit -m "fix: a while loop"` passes.
- A page's prose through a heredoc, holding `while`, with a `grep -q` after it, passes, and so does the same prose in a heredoc inside `"$(cat <<'EOF' ... EOF)"`.
- An uncapped wait after a heredoc, in a heredoc `bash` runs, in a heredoc piped into `sh`, and after `<<EOF` in quotes, in a comment or in arithmetic, refuses.
