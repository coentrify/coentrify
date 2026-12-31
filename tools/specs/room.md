# Room

The base script that starts a heavy command only while the computer has room for it and ends it with its caller, with a hook that refuses a heavy command started another way, and its spec ([A Shared Computer Keeps Room](../../standards/tooling/a-shared-computer-keeps-room.md)).

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/room.mjs -- <command>` starts a command, `--wait 20` before the `--` waits up to 20 minutes for room, and `--list` shows what plays.
- `room` in `coentrify.json` names the heavy commands by their first words under `heavy`, such as `npm run test:e2e`, and the ones that take the whole machine under `whole`, such as `blender` ([coentrify.json](../../coentrify-json.md)).
- A project wires the hook in `.claude/settings.json` as a `PreToolUse` hook on `Bash` that runs `node node_modules/coentrify/src/tools/scripts/room.mjs --hook`, beside the Commit Gate. A project that names no heavy command gets no refusal.
- Another app builds the hook from this spec, and a project that needs a script of its own marks `room` as `customized` under `checks` in `coentrify.json`.
- The script runs on macOS and Linux.
- The cases under The Check run against the base script in coentrify's own tests.

## Whether There Is Room

- A run with nothing beside it starts, whatever is free.
- Two commands that take the whole machine never run together.
- While a person is at the computer, one heavy run plays at a time. A person is there within five minutes of the last touch of the keyboard or the mouse, and only the time since that touch is read. A computer that cannot tell counts as nobody there.
- Beside others a run starts only while a quarter of the computer's memory stays free after it, by the most the command held before. What the others have still to take, by their own measures, counts as taken.
- A command with new arguments goes by the most any run of its name held. A command never measured runs alone.
- A start holds a lock while it looks, so two starts at one moment never both find the same room.
- A refusal exits 75, names what plays and gives the figures. A waiting start says so every 30 seconds.

## A Run

- The command runs at a low priority, in a process group of its own, with its output and its exit code passed on.
- The run ends, with everything it started, once its caller is gone or the script is told to end: asked first, and forced after five seconds.
- What a command leaves behind when it finishes ends with it.
- A run past twice the longest time it ever took, and past ten minutes, is ended with exit code 124.
- A run started inside a run starts at once, since its room is already counted.
- Each run that ends by itself leaves its measure: the most memory its processes held together, and, where it passed, how long it took. A run that is over before its memory can be read leaves none.

## The Notes

- The notes stand in `~/.coentrify/room`, one folder for the whole computer, so the agents of every project see each other's runs. A measure belongs to a repository, all its worktrees included.
- A run holds its place as long as one of its processes lives, so a killed script never frees it. The next start ends a run whose script is gone, and ends nothing this script did not start.
- A process counts as a run's own only where it was born when the note says, since a system hands process ids out again.
- `--list` prints each run with its command, how long it plays, the memory it holds, its process and its folder, then what is free.
- On a Mac the memory comes from `top` and `memory_pressure`, since `ps` leaves compressed memory out.

## The Check

- A run alone starts with no memory free. Beside another it starts while a quarter stays free, and is refused with the figures where it would not, or where the other has still to take that memory.
- A command never measured is refused beside another, and so is a command beside one never measured. New arguments take the most of their kind.
- Two commands under `whole` are refused together. With a person there, any second run is refused.
- `8192M+`, `8G` and `512K-` are read as `top` prints them, and so are the lines of `memory_pressure` and `ioreg`.
- The hook refuses `godot --headless`, also behind `nice`, `timeout`, an assignment, `bash -c` and another command, and names the way through the script. `echo godot`, a commit message that names it and a command through the script pass.
- A run passes its output and an exit code of 7 on, and a program that does not exist exits 127.
- A second run is refused with exit code 75, naming the one that plays, and starts once that one has ended. With `--wait` it starts by itself.
- A run told to end, and one whose caller was killed, end what they started, also while the run was starting. A run that waits for room ends without starting.
- A run whose script was killed stays on the list as one whose caller is gone, read from any time zone, and the next start ends it.
- A run past its limit exits 124. A run inside a run starts. A call with no command prints its usage and writes nothing.

## Related

- [Clean Run](clean-run.md)
- [Quiet Runner](quiet-runner.md)
- [Wait Gate](wait-gate.md)
