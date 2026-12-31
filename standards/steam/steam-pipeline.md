# Steam Pipeline

The continuous integration that builds a game, checks the build and uploads it to Steam, from the branches its flavor names.

## Why

An upload by hand skips the play that proves a build starts, and a login kept on a person's machine stops the release when the person is away.

## The Build Account

- A Steam account of its own uploads, with an email of its own and the Edit App Metadata right alone.
- The account's `config.vdf`, from a steamcmd login with its Steam Guard code, is stored base64 in the repository's secrets, set by the director ([Keep Secrets Away From Agents](../security/keep-secrets-away-from-agents.md)).

## The Jobs

- A build job exports each platform on a Linux runner, with the engine and its addons cached.
- Every download is hash-checked and every action pinned to a commit.
- A play job on each platform's own runner starts the export and runs the checks of the build on it, and its failure blocks the upload ([Checks Run The Shipped Build](../gamedev/checks-run-the-shipped-build.md)).
- The upload job runs the Steam Upload Guard first, and uploads with the app, the depots and the branch the guard prints ([Steam Upload Guard](../../tools/specs/steam-upload-guard.md)).
- The upload goes through `game-ci/steam-deploy`, or steamcmd itself.
- A failed upload prints steamcmd's build logs, since steamcmd's own exit says little.

## Per Platform

- steamcmd runs on Linux and Windows runners as it is.
- On Apple Silicon, steamcmd needs Rosetta.

## Related

- [Steam Depots](steam-depots.md)
- [Steam Release Branches](steam-release-branches.md)
- [Branching](../git/branching.md)
