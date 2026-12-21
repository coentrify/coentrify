# Steam Release Branches

The Steam branches a game's builds go live on, mapped from the project's git branches by its Branching flavor.

## Why

Steamworks sets the default branch live by hand alone, so a build reaches players only on the director's click, and every build before it is played on a private branch.

## How To Apply

- A private beta branch, such as `beta`, is made on Steamworks with a password, and it is offered only once a first build is uploaded.
- The build the director accepts is the build that goes live. No second build is made for the release.
- The acceptance build is made as a release, its devbox stripped, and uploads to the beta branch, set live there by the upload ([Devbox](../gamedev/devbox.md)).
- Once accepted, the director sets the same BuildID live on the default branch in Steamworks, and the report names that BuildID.
- The commit the accepted build came from is the one tagged with the version, and the tag uploads nothing.
- A change after the acceptance makes a new build, which is accepted again.
- The Steam Upload Guard refuses to set the default branch live, as Steamworks does ([Steamworks: Uploading To Steam](https://partner.steamgames.com/doc/sdk/uploading)).
- A git branch or tag that `branches` in `steam.json` leaves out never uploads, so a work branch reaches no player.

## By Flavor

- [Trunk](../git/branching.md#trunk): main uploads to the beta branch, and the commit of the accepted build takes the version's tag.
- [Release Branches](../git/branching.md#release-branches): a release branch uploads to the beta branch, and the commit of the accepted build takes the version's tag.
- [Environment Branches](../git/branching.md#environment-branches): the acceptance branch uploads to the beta branch. Main takes the accepted commit and uploads nothing, and neither does the trunk.

## Related

- [Branching](../git/branching.md)
- [Steam Pipeline](steam-pipeline.md)
