# Quiet Runner

A spec for the script that runs a project's engine for an agent without reaching the director's screen, keyboard or speakers, and runs the suites within the machine's free capacity, and for the hook that refuses a run outside it ([Silent Runs](../../standards/gamedev/silent-runs.md)). Each engine starts its own way, so a project writes the runner for its engine, and names it in its testing doc.

## What It Does

- A run that draws nothing, such as a test or a check, starts the engine headless.
- A run that needs a picture, such as a capture, starts the engine in the background with no window at all, through an embedded or offscreen display or the platform's equivalent, and hands the front straight back to the app that held it. Godot's embedded display is one such route.
- A window placed off the screen is never the way, since a system can clamp it onto a screen, and an engine can bring it to the front.
- A run that needs a picture draws every frame with no window, once the scene has stepped, so a recording moves every step. A system skips drawing what nobody can see, and a draw forced before the step shows the step before.
- Every run is muted.
- A run of a suite the project's suite list marks drawn, one that reads instanced or drawn state, refuses to start headless, at once, before any lock, naming the suite and the reason ([Godot Drawn Suites](../../standards/godot/godot-drawn-suites.md)).
- A run that needs a picture reads whether the screen is locked before it waits on any lock, and refuses at once while it is, since a system can draw no window on a locked screen, as macOS does. The runner reads the lock by the platform's own means: on macOS `CGSSessionScreenIsLocked` in `ioreg -n Root -d1 -a`, on Linux with systemd `loginctl show-session -p LockedHint` ([Godot Drawn Runs On A Locked Screen](../../standards/godot/godot-drawn-runs-on-a-locked-screen.md)).
- A run that measures or gates, such as a run of every suite, is taken with the screen awake, and its report says so.
- A setting of the runner steps a whole-game suite on a fixed frame rate with no wait for the clock, in Godot `--fixed-fps` ([Godot Suites On A Fixed Step](../../standards/godot/godot-suites-on-a-fixed-step.md)).
- A generation of git-ignored data writes beside the data a record of its inputs: each file under the project it loaded or read, with its hash.
- The record comes from tracing the generator's reads, such as a module loader hook and a wrapper of file reads for a Node generator, so no list of inputs is kept by hand.
- Before any engine run, the runner generates the data again where it is missing, has no record, or has an input changed or gone. An input has changed when its file is newer than the record and its hash differs, so fresh data costs file times alone.
- Runs side by side never generate at once: a suite that rebuilds the data runs first, alone.
- A run on a stale import imports the project first, headless, and says so, naming each changed asset. A run imports only when the import is stale: an import before every run costs each run seconds, and writes into the main tree's import while an open editor holds it.
- An import is stale when it is missing, in a fresh worktree say.
- An import is stale when a source asset changed after it, such as a model, a texture or a sound exported again. A source asset has changed when its file is newer than the engine's record of its import, and its hash differs from the hash that record holds.
- A source asset only touched, by a checkout say, hashes the same and imports nothing.
- An import is stale when an asset the engine imports has no import settings beside it, outside a folder the engine ignores, since the asset was never imported.
- A run with no changed asset reads file times alone, and hashes only a source newer than its record, so it stays cheap.
- A parse of scripts alone loads no asset, and imports for no changed asset.
- In Godot the record is `.godot/imported/<file>-<hash>.md5`, found through the `path` in the asset's `.import` file, and its `source_md5` is the md5 of the source file.
- A capture run takes the capture lock first, in the repository's shared git folder, and waits while the lock is full. The lock holds as many captures as the graphics card keeps steady beside the machine's other work: the most captures at once whose recordings keep every frame, measured once on the machine, and one until measured. A lock whose process is gone holds nothing.
- A suite run that starts the engine or another heavy tool, such as a browser suite, an engine's checks or the component stories, takes the suite lock first, in the repository's shared git folder, and waits while the lock is full. The lock admits a suite while the machine's free capacity holds one more, read as the suite starts, and one at a time until the load one suite adds is measured.
- A run of several suites, such as a run of every suite, runs its own suites side by side, the longest first, each taking a place in the suite lock as the free capacity allows.
- The pool's width follows the machine's free capacity, read before each suite starts: the core count less the load, divided by the load one suite adds, and one at least. Load counts the same whatever process makes it, a person's or an agent's.
- A run that needs the machine alone, such as one that times its frames, takes every place in the suite lock. Once another run waits, it keeps them for a set time at most, three minutes by default, stated in the testing doc.
- At that limit the run ends, says that it proved nothing, and fails. With nobody waiting it plays on.
- A run whose timed run in the testing doc is longer than the limit refuses to start while a builder is at work. The refusal names the short route to what it measures, and the hour when nobody builds, which is the full run's too ([Landing](landing.md#full-run)).
- A suite heavy in memory starts only where free memory holds it, by the most memory that suite held in earlier runs, and never beside another heavy one.
- Drawn suites take a lane of their own, as wide as the graphics card holds: the most drawn suites at once whose frame checks still pass, measured once on the machine. Past it, the engine stalls on the card's fences ([Godot Drawn Suites](../../standards/godot/godot-drawn-suites.md)).
- Headless suites beside a drawn one run under `nice`, so the drawn suite's frames keep their time.
- A suite that fails beside others runs again alone once the rest are done, and that verdict stands, its first log kept.
- The testing doc states the load one suite adds, the drawn lane's width and the capture lock's width per machine, keyed by the machine's name, beside the runs that measured them. A machine with no figures of its own measures them, at one wide until it has.
- A check of pages or scripts alone, such as the repository's own checks, the unit run and the type check, takes no lock and runs at once beside a suite.
- The suite lock keeps a run log, a line per run with its wait and its hold apart, where a landing's time is measured.
- A run that waits names the run that holds the lock at once, to standard error: its process, its command and its working tree. A run started under one that holds the lock runs at once under it.
- A run that still waits says so again, naming the holder, at an interval under the idle time of any watch on the runner, such as every 30 seconds, so a wait never reads as hung.
- A run checks its caller at an interval, by its parent process, which turns to the init process once the caller ends.
- A waiting run whose caller is gone stops waiting. A running run whose caller is gone ends its engine, as a run told to end does, and frees its locks.
- A waiter keeps no file through its wait, and a run that takes a lock sweeps the files of waiters that are gone.
- A run that ends as hung at its idle time frees the lock with it, and a lock whose process is gone holds nothing.
- An environment variable the testing doc names sets the repository whose shared git folder holds the locks.
- A test of the runner, or of a script that takes the suite lock, points the variable at a scratch repository of its own, never the machine's, so it never waits behind a builder's suite. The project's test helper sets it once for every such test.
- A run whose output holds a line that marks a failed requirement fails with exit code 1, whatever the engine's own exit code, so the exit code stays true to the output. The marker is the project's own, such as `FAIL` at the start of a line, and the testing doc names it. The runner lists each failed line and names the fix: fix the product, or the check where the check is wrong, and never hide the line ([Gate Commits On Exit Codes](../../standards/commits/gate-commits-on-exit-codes.md)).
- A run whose engine crashes fails with exit code 1 and names the crash, whatever the engine's own exit code, since a launcher can end with 0 however the engine ended. The crash is read from the engine's crash line, a marker the testing doc names, or from the signal a headless engine died of.
- A signal the runner sent to end a hung run counts as no crash: the run fails as hung.
- A run reads the engine's output as it comes, and ends the engine at its first load error, headless or not. An engine prints a load error and runs on, and the code that would keep its window away can stand in the script that failed to load.
- A run that prints nothing for its idle time ends as hung, with exit code 1. The idle time is about twice the longest silent stretch of its kind, rounded up to the minute, so a hung run ends soon, however long the run.
- A runner that prints the engine's output only once the engine quits prints a progress line to its standard error while the engine runs, at an interval under the idle time of any watch on the runner, such as a landing's, so a long run reads as live.
- The progress line starts with none of the lines a reader of a run looks for: a failed check, the closing line, an error or a test runner's summary.
- An environment variable the testing doc names sets the progress interval.
- A runner told to end, by a signal to its process group or a Ctrl-C, ends the engine it started and fails.
- The runner finds the engine by a marker among the engine's arguments, since an engine started through the platform's app launcher, `open` on macOS say, runs outside the runner's process group.
- An engine that ignores the first signal for a second is killed, so no engine plays on beside the next run and shares its scratch files.
- A run that never stops printing ends at its cap, with exit code 1. The cap is about twice the longest run of its kind, rounded up to the minute.
- Once a run passes three quarters of its cap, the runner prints a warning that names the cap the run uses and where it lives, the runner's default or the kind's own in its script, with the testing doc's timed run beside it.
- The warning names the fix: time the run again, raise the cap where it lives and update the testing doc's timed run, never trim the run to fit. The environment variable sets the cap for one run alone, so the warning says setting it is no fix.
- The longest run and the longest silent stretch of a kind are timed once on each machine, quiet, before its idle time and its cap are set there.
- The idle time and the cap each have a default, and an environment variable the testing doc names sets each for a run. A kind of run that comes close to a default, an import or a long capture say, names its own in its script.
- The testing doc states each idle time and each cap beside the timed run it rests on, with the machine it was timed on.
- A run that saves stills or frames prints a line for each still, or for each second of footage, so a long capture never goes quiet.
- A run of an engine flag that quits by itself, an import say, ends at its idle time or its cap, since its report can name scripts it never runs.

## The Hook

- A hook runs before every shell command an agent runs, where the agent's app supports such a hook, and refuses one that runs the engine outside the quiet runner. The hook's message names the runner.
- The hook reads the command word of each command, after the variables and wrappers before it, a shell's `-c` script and a command substitution included.
- The hook refuses the engine's binary, and an open of its app through the platform's launcher, such as `open`, `xdg-open` or `start`.
- A word that only names the engine, in a path or a message, passes.
- The runner starts the engine from its own process, which no hook sees, so it needs no exception.

## The Check

- While a capture run lasts, the focused window, read ten times a second, never belongs to the engine.
- While a picture run lasts, the display server lists no window of the engine, on one screen or on two.
- A capture run records a scene that moves every frame, and every frame of the recording differs from the one before.
- A headless run opens no window.
- The first run in a fresh worktree says it imports first, then runs and passes. A second run skips the import, and a run in the main tree is as it was.
- An asset exported again after the import has the project imported before the next run, and the run names the asset.
- An asset only touched after the import, or older than it, imports nothing.
- An asset with no import settings beside it has the project imported before the next run.
- With the capture lock one wide, two capture runs started together run one after the other, and with it two wide, side by side.
- The pool's tests plant each fault, and each fails: suites past the free capacity, drawn suites past their lane, `nice` on a drawn suite, and a rerun beside another suite.
- A drawn suite started headless refuses within a second, before any lock, naming the suite.
- With the screen's lock read stubbed to locked, a run that needs a picture refuses within a second, before any lock.
- The fixed-step setting reaches Godot as `--fixed-fps`.
- A changed input of generated data, and a changed module the generator imported, each bring a generation. Fresh data stays as it is, data with no record is generated again, and a failing generator stops the run.
- A waiter under a short idle watch lives while another run holds the lock, by its repeated line, and ends as hung with the repeat planted out.
- A waiter, and a headless run, whose parent ends stop within the interval, and a killed waiter leaves no file.
- With free capacity for one suite alone, two suites of different kinds started together run one after the other, the second naming the first while it waits, and with capacity for two, side by side.
- A page check started while the suite lock is full finishes at once, and an engine check started then waits for it.
- A run that holds the whole machine ends at the limit once another waits, says that it proved nothing and exits 1, and the other starts. With nobody waiting, the same run plays to its end.
- A run longer than the limit refuses while a builder is at work, naming the short route, and starts with nobody at work.
- A run started inside a run that holds the suite lock starts at once.
- A run that hangs frees the suite lock at its idle time.
- A lock left by a killed run never stops the next.
- With a live process holding the project's own suite lock, a run started with the variable on a scratch repository runs at once.
- A run whose engine prints its crash line and exits 0 fails with exit code 1 and names the crash.
- A headless engine killed by a signal fails with exit code 1, naming the signal.
- A run the runner ends as hung is named hung, never a crash.
- A check whose output holds one `FAIL` line among its passes fails with exit code 1 and lists that line, while the engine exits 0. A check whose lines all pass exits 0.
- Given a scene whose script does not parse, a headless run and a capture run each end within a second, the error printed and exit code 1.
- A scene that prints once and never quits ends at its idle time with exit code 1, and no window stays on the screen.
- A scene that keeps printing past its idle time runs on, and ends with its own exit code.
- A scene that never stops printing ends at its cap with exit code 1, after a warning at three quarters of the cap that names the fix.
- The warning's words name the cap's home, the runner's default or the kind's script, and the testing doc, and say that the environment variable is no fix.
- The environment variable of the idle time ends a quiet scene at the time it sets.
- A capture of ten seconds prints a line for each second, and never ends as idle.
- A run that prints its output at the end lives past a 1 second idle watch on the runner with a progress interval under a second, and is ended as hung without one.
- A runner sent SIGTERM ends a marked engine process that runs in a process group of its own, and fails.
- An engine that ignores SIGTERM is killed within about a second of it.
- The testing doc states the default idle time and cap beside their timed runs, and each kind's own beside its own.
- Given an engine whose binary is `forge` and a runner script `run:quiet`, `forge --version` is refused with exit code 2 and a message naming the runner.
- `npm run run:quiet -- --headless --version`, `grep -rn forge docs` and `git commit -m "fix: forge run"` pass.
