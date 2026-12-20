# Godot Drawn Runs On A Locked Screen

A run that needs a picture reads whether the screen is locked before it waits on any lock, and refuses at once while it is.

## Why

macOS draws no window while the session's screen is locked or asleep, so a windowless Godot steps no drawn frame, and the run ends as hung with no cause named. A run of every suite that outlasts the screen's timeout comes back inconclusive.

## How To Apply

- The quiet runner reads the screen's lock before a run that needs a picture waits on any lock, and refuses at once, saying the screen is locked ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- On macOS the session's state holds the lock, `CGSSessionScreenIsLocked` in `ioreg -n Root -d1 -a`.
- A run that measures or gates, such as a run of every suite, is taken with the screen awake, and its report says so.

## The Check

- A test stubs the lock's reading to locked, and the run refuses within a second, before it takes any lock. With the refusal planted out, the test fails.

## Related

- [Godot Drawn Suites](godot-drawn-suites.md)
- [Silent Runs](../gamedev/silent-runs.md)
