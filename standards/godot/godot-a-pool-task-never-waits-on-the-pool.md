# Godot: A Pool Task Never Waits On The Pool

A task in Godot's `WorkerThreadPool` never waits on low-priority tasks it adds to the same pool. Work that waits on its parts is led from a `Thread` or the main thread.

## Why

Godot gives low-priority tasks only a share of the pool. On a machine with many cores the wait passes unseen, and on three or four cores the share is one thread, which the waiting task can hold, so the load hangs.

## How To Apply

- The one who waits is a `Thread` of its own or the main thread, or it adds its parts at high priority.
- Before a release, a load is played with `threading/worker_pool/max_threads` capped at the core count of the smallest target. An `override.cfg` beside the program sets the cap.
- A runner of packed builds writes the capped `override.cfg` for every run.

## The Check

- A test over the scripts finds a function handed to `WorkerThreadPool` that adds low-priority tasks and waits on them, itself or through a function of its script.

## Related

- [Godot Exports Pack What The Game Reads](godot-exports-pack-what-the-game-reads.md)
- [Checks Run The Shipped Build](../gamedev/checks-run-the-shipped-build.md)
