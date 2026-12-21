# Steam Release Branches

The Steam branches a game's builds go live on, mapped from the project's git branches by its Branching flavor.

## Why

Steamworks sets the default branch live by hand alone, so a build reaches players only on the director's click, and every build before it is played on a private branch.

## How To Apply

- A private beta branch, such as `beta`, is made on Steamworks with a password, and it is offered only once a first build is uploaded.
- The acceptance build uploads to the beta branch and is set live there by the upload.
- The live build uploads to the default branch, where the upload leaves it, and the director sets it live in Steamworks.
- The Steam Upload Guard refuses to set the default branch live, as Steamworks does ([Steamworks: Uploading To Steam](https://partner.steamgames.com/doc/sdk/uploading)).
- A git branch or tag that `branches` in `steam.json` leaves out never uploads, so a work branch reaches no player.

## By Flavor

- [Trunk](../git/branching.md#trunk): a version's tag on main uploads to the default branch, and main itself uploads to the beta branch.
- [Release Branches](../git/branching.md#release-branches): a release branch uploads to the beta branch, and its version's tag to the default branch.
- [Environment Branches](../git/branching.md#environment-branches): the acceptance branch uploads to the beta branch, and main to the default branch. The trunk uploads nothing.

## Related

- [Branching](../git/branching.md)
- [Steam Pipeline](steam-pipeline.md)
