# A Crash Leaves A Report

Relevant for: a game played outside the team.

A game that crashes leaves behind what happened, notices it at the next start, and sends it only with the player's yes.

## Why

A player whose game vanished says that it crashed, and nothing more. What led there is gone, and the crash comes back.

## How To Apply

- The game keeps a short log as it runs: the build, the system, the graphics card, the settings, the level and the last few things that happened.
- The log is written as it goes, since a crash gives no last word.
- A mark is set at the start and taken away at a clean end. A start that finds the mark knows that the last run crashed.
- The next start then says so in a line, offers the report, and starts as usual.
- A start that crashed right after a change of a setting offers the setting from before.
- A report is sent only on the player's yes, shows what is in it, and holds no name, no path with a name in it and no text the player typed.
- The symbols of every released build are kept, so its report can be read.

## The Long Run

- From Beta on, code runs the busiest scene for as long as a long session, and compares the memory and the frame time of the last minutes with those of the first (soak test). Memory that only grows is a leak.
- The run needs no agent. A script plays it, and an agent reads the result.

## The Check

- A build is made to crash on purpose, and the next start offers the report.

## Related

- [Save Games](save-games.md)
- [Frame Budget](frame-budget.md)
- [Checks Run The Shipped Build](checks-run-the-shipped-build.md)
