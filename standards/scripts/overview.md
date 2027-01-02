# Overview

The Scripts standards: npm scripts, and the Node scripts they run.

- [A Script Converges When Rerun](a-script-converges-when-rerun.md) - a script that changes state applies only the difference, so a second run or a run after a crash ends in the same place
- [A Script Ends As Its Event Loop Drains](a-script-ends-as-its-event-loop-drains.md) - a Node script sets its exit code and ends once nothing is left to run, never by `process.exit()`
- [A Script Refuses An Option It Does Not Know](a-script-refuses-an-option-it-does-not-know.md) - a script that changes something refuses every word it does not read before it changes anything, and looks up each name it is given
- [No npx In Scripts](no-npx-in-scripts.md) - no npx in checked-in scripts
- [npm Script Naming](npm-script-naming.md) - `<verb>:<app>:<thing>`, separate scripts per context
- [Thin Wrappers In CI And Hooks](thin-wrappers-in-ci-and-hooks.md) - git hooks and CI call npm scripts, while agent harness hooks call Node directly or batch through Run Hooks
