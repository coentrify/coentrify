# A Library Is Picked For A Need

An outside library, plugin or starter project comes in for a need the project has now, once its license, its upkeep, its fit and its size were read in the library itself.

## Why

A list of twenty great libraries says what others built with them. A library takes a minute to add and stays for years, with its license, its faults and its updates.

## The Need First

- The need is one line, written before any library is looked at.
- What stands comes first: the platform, the engine, a library the project already has.
- Where a few lines of the project's own do the job, they win over a library used for one function.
- Stars, lists and posts show that a library exists, and say nothing about its fit.

## What Is Read

- The license is read in the license text inside the package, never on a list or a catalog page. Free to download is not free to sell.
- Pictures, models, sounds and other people's code inside a library each have a license of their own.
- The upkeep is the date of the last release and how many came in a year. A small library that is finished can stay as it is, and one that follows another that moves cannot.
- The fit is the versions the library accepts, such as its `peerDependencies`, held against what the project runs. The newest of two libraries need not go together.
- The size is measured in the project's own build with the one import it needs, minified and compressed, never taken from the library's page.
- What the library contacts while it runs is named, such as a server, a relay or a font host, since the user's address goes there.

## Trying It

- The library is tried on the smallest real thing of the project, on the slowest machine it is made for, beside the way without it.
- The library stands behind one file of the project's own, so it can be swapped.
- A finished game or a starter project is read for how it works. Code copied from it keeps its license note, and another game with new pictures is no game of one's own ([No Asset Flips](../gamedev/game-design-laws-own-style.md#no-asset-flips)).

## Once It Is Taken

- The director is told the library's name, its need and its license. One that costs money waits for the director's word.
- The version is pinned, and updated as [Keep Dependencies Current](keep-dependencies-current.md) says.

## Related

- [Keep Dependencies Current](keep-dependencies-current.md)
- [Defer Tooling Until The Cost Shows Up](defer-tooling-until-the-cost-shows-up.md)
- [Verify APIs Against Docs And The Installed Artifact](../behavior/verify-apis-against-docs-and-the-installed-artifact.md)
- [License Beside The File](../gamedev/license-beside-the-file.md)
- [Libraries For A Browser Game](../browser-games/libraries-for-a-browser-game.md)
