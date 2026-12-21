# Steam Depots

The depots a game's builds go into on Steam, one per platform, with their IDs in one file the upload reads.

## Why

A depot that sits in no package reaches no player, and an ID typed in a workflow drifts from Steamworks.

## How To Apply

- Each platform the game ships on gets a depot of its own, such as Windows, Linux and macOS.
- Each depot sits in both the store package and the developer package on Steamworks.
- Each platform gets a launch option on Steamworks, pointing at its executable.

## steam.json

One file at the root of the repository holds the IDs the upload reads.

```json
{
  "app": 1234560,
  "depots": { "windows": 1234561, "linux": 1234562, "macos": 1234563 },
  "branches": { "acc": "beta", "main": "default" },
  "storePack": "steam/store-pack"
}
```

- `app` is the app ID, and `depots` the depot ID of each platform.
- `branches` maps each git branch or tag that uploads to its Steam branch, and a key ending in `*`, such as `v*`, takes every version's tag ([Steam Release Branches](steam-release-branches.md)).
- `storePack` is the folder of the store pack ([Steam Store Assets](steam-store-assets.md)).
- The Steam Upload Guard, a base script in the tools, reads the file before every upload and refuses an unset or repeated ID ([Steam Upload Guard](../../tools/specs/steam-upload-guard.md)).

## Related

- [Steam Pipeline](steam-pipeline.md)
- [Steam Release Branches](steam-release-branches.md)
