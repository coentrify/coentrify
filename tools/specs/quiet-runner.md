# Quiet Runner

A spec for the script that runs a project's engine for an agent without reaching the director's screen, keyboard or speakers ([Silent Runs](../../standards/gamedev/silent-runs.md)). Each engine starts its own way, so a project writes the runner for its engine, and names it in its testing doc.

## What It Does

- A run that draws nothing, such as a test or a check, starts the engine headless.
- A run that needs a picture, such as a capture, starts the engine in the background with its window off the screen, and hands the front straight back to the app that held it.
- Every run is muted.
- A run in a checkout without the engine's import, a fresh worktree say, imports the project first, headless, and says so. It imports only when the import is missing: an import before every run costs each run seconds, and writes into the main tree's import while the director's editor holds it.
- A capture run takes the capture lock first, in the repository's shared git folder, and waits while another holds it, so two captures never share the graphics card with the director's window at once. A lock whose process is gone holds nothing.

## The Check

- While a capture run lasts, the app in front, read ten times a second, is never the engine.
- A headless run opens no window.
- The first run in a fresh worktree says it imports first, then runs and passes. A second run skips the import, and a run in the main tree is as it was.
- Two capture runs started together run one after the other.
- A lock left by a killed run never stops the next.
