# Steam Store Pack Check

The base script of a check that holds a game's Steam store pack to the sizes table of Steam Store Assets, and its spec ([Steam Store Assets](../../standards/steam/steam-store-assets.md)).

## The Base Script

- `tools/scripts/steam-store-pack-check.mjs` in the installed package is the check. A project runs `node node_modules/coentrify/src/tools/scripts/steam-store-pack-check.mjs` from the root of the repository, so an update brings every change to the check.
- A project that needs a check of its own marks `steam-store-pack-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- By hand once the pack changes, and in the pipeline before an upload.
- The check refuses with a message that names the file, what it breaks and the standard.

## What It Does

- The pack is the folder `storePack` in `steam.json` names, `steam/store-pack` when left out or with no `steam.json`.
- The check reads the sizes table from the Steam Store Assets standard in the installed package, so the standard is the one source of the sizes.
- A size reads as exact, such as `920x430`, as `1280 wide or 720 tall`, or as `at least 1920x1080, 16:9, at least 5`.
- The check refuses a missing required file, a file whose bytes are not its format, a file off its size, and fewer files of a pattern than the table asks for.
- A table row whose size the check does not read ends with exit code 2 and names the row.

## The Check

- A full pack at every size passes, with the optional page background left out.
- A missing required file refuses, naming the asset and Steam Store Assets.
- A capsule off its size refuses, naming both sizes.
- Four screenshots refuse, and so does a screenshot off 16:9 or under 1920x1080.
- A library logo passes at 720 tall, and refuses at neither 1280 wide nor 720 tall.
- An app icon saved as a PNG under its JPG name refuses as no JPG.
- The pack is read from `storePack` in `steam.json`.
- A missing pack folder refuses, naming the fix.
