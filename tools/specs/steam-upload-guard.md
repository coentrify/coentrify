# Steam Upload Guard

The base script that checks `steam.json` before a game's upload to Steam, and prints what the upload sends, and its spec ([Steam Depots](../../standards/steam/steam-depots.md), [Steam Release Branches](../../standards/steam/steam-release-branches.md)).

## The Base Script

- `tools/scripts/steam-upload-guard.mjs` in the installed package is the guard. The upload job runs `node node_modules/coentrify/src/tools/scripts/steam-upload-guard.mjs <git ref>` from the root of the repository, so an update brings every change to the guard.
- A project that needs a guard of its own marks `steam-upload-guard` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- In the pipeline's upload job, before steamcmd, with the git ref the build comes from, a branch or a tag.
- A refusal ends the job before anything reaches Steam.

## What It Does

- The guard reads `steam.json` at the root of the repository.
- The guard refuses an app ID or a depot ID that is no whole number above zero, a depot ID used twice, and a depot ID equal to the app ID.
- The guard refuses a git ref that `branches` leaves out, since a work branch never uploads.
- A key of `branches` that ends in `*`, such as `v*`, matches every ref it opens, such as a version's tag, and a ref's own key wins over a pattern.
- On a pass, the guard prints one line of JSON: `app`, `depots` and `setLive`, the Steam branch the upload sets live.
- A git ref mapped to `default` prints an empty `setLive`, since Steamworks sets the default branch live by hand alone, and a note on standard error says so.
- No git ref named ends with exit code 2.

## The Check

- A git branch mapped to a beta branch passes and prints the app, the depots and the beta branch to set live.
- A git branch mapped to `default` passes with an empty `setLive`, and says the build goes live by hand.
- A git ref left out of `branches` refuses, naming Steam Release Branches.
- A version tag matches a key ending in `*`, and a ref of its own key wins over the pattern.
- A missing `steam.json` refuses, naming Steam Depots, and so does one that is no JSON.
- An unset app ID refuses, and so does a placeholder of zero.
- An empty `depots`, a depot ID as a string, a repeated depot ID and a depot ID equal to the app ID refuse.
- No git branch named ends with exit code 2.
