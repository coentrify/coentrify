# A Shared Computer Keeps Room

Agents that work on a person's own computer leave the person room: a heavy run waits for free memory, tools that take the whole machine go one at a time, and fewer runs play while the person is there.

## Why

The test runs and model builds of several agents side by side can take more memory than the machine has. Some then run on for hours after the agent that started them is gone, and the person's own work crawls.

## Memory First

- A heavy run starts only while the machine has the memory for it, by the most that command held in earlier runs, and some gigabytes always stay free.
- A run with nothing beside it always starts, so nothing waits forever.
- On a Mac, `ps` leaves compressed memory out and can show a build of 8 GB as 200 MB. `top` shows the real figure.

## One Lock For The Large Tools

- Tools that take the whole machine, such as a 3D program's build, wait behind one lock.
- The program itself holds the lock, so a killed caller never frees it while the program still runs.

## While The Person Is There

- The last touch of the keyboard or the mouse tells whether the person is at the computer, and fewer runs play at once while they are.
- Only the time since that touch is read, never what was typed or clicked.

## Nothing Outlives Its Caller

- A run looks for its caller itself, and ends with the caller, along with everything the run started.
- One command shows what runs, since when, for whom and with how much memory.

## Related

- [Quiet Runner](../../tools/specs/quiet-runner.md)
- [Parallel Agents](parallel-agents.md)
- [Always-On Machine](always-on-machine.md)
