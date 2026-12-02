# Quiet Runner

A spec for the script that runs a project's engine for an agent without reaching the director's screen, keyboard or speakers, and for the hook that refuses a run outside it ([Silent Runs](../../standards/gamedev/silent-runs.md)). Each engine starts its own way, so a project writes the runner for its engine, and names it in its testing doc.

## What It Does

- A run that draws nothing, such as a test or a check, starts the engine headless.
- A run that needs a picture, such as a capture, starts the engine in the background with its window off the screen, and hands the front straight back to the app that held it.
- A run that needs a picture draws every frame while its window is off the screen, once the scene has stepped, so a recording moves every step. A system draws no window nobody can see, and a draw forced before the step shows the step before.
- Every run is muted.
- A run in a checkout without the engine's import, a fresh worktree say, imports the project first, headless, and says so. A run imports only when the import is missing: an import before every run costs each run seconds, and writes into the main tree's import while the director's editor holds it.
- A capture run takes the capture lock first, in the repository's shared git folder, and waits while another holds it, so two captures never share the graphics card with the director's window at once. A lock whose process is gone holds nothing.
- A run reads the engine's output as it comes, and ends the engine at its first load error, headless or not. An engine prints a load error and runs on, and the code that would move its window away can stand in the script that failed to load.
- Every run ends at a time limit with exit code 1: about twice the longest run of its kind, rounded up to the minute, so a hung run never holds the machine for long.
- The longest run of a kind is timed once, on a quiet machine, before its limit is set.
- A kind of run that comes close to the default limit, an import or a long capture say, names its own limit in its script.
- The testing doc states each limit beside the timed run it rests on.
- A run of an engine flag that quits by itself, an import say, ends only at the limit, since its report can name scripts it never runs.

## The Hook

- A hook runs before every shell command an agent runs, where the agent's app supports such a hook, and refuses one that runs the engine outside the quiet runner. The hook's message names the runner.
- The hook reads the command word of each command, after the variables and wrappers before it, a shell's `-c` script and a command substitution included.
- The hook refuses the engine's binary, and an `open` of its app.
- A word that only names the engine, in a path or a message, passes.
- The runner starts the engine from its own process, which no hook sees, so it needs no exception.

## The Check

- While a capture run lasts, the app in front, read ten times a second, is never the engine.
- A capture run records a scene that moves every frame, and every frame of the recording differs from the one before.
- A headless run opens no window.
- The first run in a fresh worktree says it imports first, then runs and passes. A second run skips the import, and a run in the main tree is as it was.
- Two capture runs started together run one after the other.
- A lock left by a killed run never stops the next.
- Given a scene whose script does not parse, a headless run and a capture run each end within a second, the error printed and exit code 1.
- A scene that never quits ends at the limit with exit code 1, and no window stays on the screen.
- The testing doc states the default limit beside its timed run, and each kind's own limit beside its own.
- Given an engine whose binary is `forge` and a runner script `run:quiet`, `forge --version` is refused with exit code 2 and a message naming the runner.
- `npm run run:quiet -- --headless --version`, `grep -rn forge docs` and `git commit -m "fix: forge run"` pass.
