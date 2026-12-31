# A Shared Computer Keeps Room

Agents that work on a person's own computer leave the person room: a heavy run waits for free memory, tools that take the whole machine go one at a time, and fewer runs play while the person is there.

## Why

The test runs and model builds of several agents side by side can take more memory than the machine has. Some then run on for hours after the agent that started them is gone, and the person's own work crawls.

## Memory First

- A heavy run starts only while the machine has the memory for it, by the most that command held in earlier runs, and a quarter of the machine's memory always stays free.
- A run with nothing beside it always starts, so nothing waits forever.
- A command nobody measured yet runs alone the first time.
- On a Mac, `ps` leaves compressed memory out and can show a build of 8 GB as 200 MB. `top` shows the real figure.

## One Lock For The Large Tools

- Tools that take the whole machine, such as a 3D program's build, wait behind one lock.
- The program itself holds the lock, so a killed caller never frees it while the program still runs.

## While The Person Is There

- The last touch of the keyboard or the mouse tells whether the person is at the computer, and one heavy run at a time plays while they are.
- A heavy run plays at a low priority, so the person's own programs go first.
- Only the time since that touch is read, never what was typed or clicked.

## Nothing Outlives Its Caller

- An agent ends every run it started before it reports, and names one it could not end.
- A run past twice the longest time it ever took, and past ten minutes, is ended and reported.
- A run looks for its caller itself, and ends with the caller, along with everything the run started.
- One command shows what runs, since when, for whom and with how much memory.
- A run takes its temporary files with it ([Test Design: A Run Leaves Nothing Behind](../tests/test-design-a-run-leaves-nothing-behind.md)).

## The Room Script

- Room, a base script in the tools, holds these rules, and its hook refuses a heavy command started another way ([Room](../../tools/specs/room.md)).
- A project names its heavy commands under `room` in `coentrify.json` ([coentrify.json](../../coentrify-json.md)).
- A project whose engine has a runner of its own starts that runner through Room.

## Related

- [Quiet Runner](../../tools/specs/quiet-runner.md)
- [Parallel Agents](parallel-agents.md)
- [Always-On Machine](always-on-machine.md)
