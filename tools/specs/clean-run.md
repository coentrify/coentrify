# Clean Run

The base script that runs a suite in a temporary folder of its own and removes the folder with everything in it, and its spec ([Test Design: A Run Leaves Nothing Behind](../../standards/tests/test-design-a-run-leaves-nothing-behind.md)).

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/clean-run.mjs -- <command>` runs a command. A project puts it in front of the runner in each npm script that plays a suite: `"test:unit": "node node_modules/coentrify/src/tools/scripts/clean-run.mjs -- vitest run"`.
- A suite that starts through Room keeps doing so, with Clean Run inside: `room.mjs -- npm run test:e2e` ([Room](room.md)).
- A project with a runner of its own builds this in from this spec, and marks `clean-run` as `customized` under `checks` in `coentrify.json`.
- The script runs on macOS and Linux.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- The command finds the folder under `TMPDIR`, `TEMP` and `TMP`, where every language looks for the temporary folder, so nothing in the tests or the product changes.
- The output and the exit code are the command's own. A program that does not exist exits 127, and a run told to end exits 128 and the signal's number.
- The folder goes as the command ends: passed, failed or told to end.
- What stood in the folder at the end is named on one line, by kind, with the number and the size. The line fails nothing.
- A killed run leaves its folder. The next run removes it once neither the script nor its command lives, and says so.
- Nothing else in the system's temporary folder is touched.

## Where The Folder Stands

- The folder stands in the system's temporary folder, under `clean-run-`, the process id of the script and a random end.
- On a Mac the folder stands in `/tmp`. The system's own temporary folder has a long path there, and a program that opens a socket in a folder under it, such as Chromium or Electron, fails past the 104 characters a socket's path may have.

## Caches

- The caches of Node, Playwright and Jest stand in the temporary folder by default. A cache that stands there is linked into the run's folder, and one the run makes for the first time moves out at its end, so no run starts without its cache.
- Another tool that keeps a cache in the temporary folder gets a place for it in its own settings.

## The Check

- A run passes its output and an exit code of 7 on, sees a temporary folder of its own, and leaves nothing.
- A run that leaves two folders of one kind and one of another passes, and the line names three, both kinds and the two.
- A run told to end exits 143 and leaves nothing.
- The folder of a killed run stays while its command lives, and the next run after that removes it.
- With the long temporary path of a Mac the run's folder stands in `/tmp`.
- A cache made in one run is read in the next, and a folder of somebody else's in the temporary folder stays.
- A call with no command prints its usage and exits 1.

## Related

- [Quiet Runner](quiet-runner.md)
- [Suite Watch](suite-watch.md)
