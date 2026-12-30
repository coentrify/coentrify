# Libraries For A Browser Game

Known libraries for a game in a browser, each with its need, its license, what it adds to the download and what to know before it is taken. The list is a place to start looking, and [A Library Is Picked For A Need](../tooling/a-library-is-picked-for-a-need.md) decides.

Relevant for: a game in a browser that takes outside libraries.

## Why

A player waits for every library before the first picture, and a license or a version that does not fit shows up late.

## Drawing

| Library | For | License | Adds | What to know |
| --- | --- | --- | --- | --- |
| [three.js](https://threejs.org) 0.188 | drawing in 3D | MIT | 134 KB | draws alone, so the physics, the input and the game around it are the project's |
| [Babylon.js](https://www.babylonjs.com) 9.40 | a whole 3D engine | Apache-2.0 | 360 KB | imported part by part, since the whole package is 1.9 MB |
| [PlayCanvas](https://playcanvas.com) 2.25 | a whole 3D engine | MIT | 536 KB | an editor on the web goes with it |
| [LittleJS](https://github.com/KilledByAPixel/LittleJS) 1.31 | small games in 2D | MIT | 201 KB | comes with input, sound and particles |

## Beside three.js

| Library | For | License | Adds | What to know |
| --- | --- | --- | --- | --- |
| [postprocessing](https://github.com/pmndrs/postprocessing) 6.39 | glow and color over the picture | Zlib | 16 KB | for the WebGL renderer alone, and accepts three.js below 0.188 |
| [camera-controls](https://github.com/yomotsu/camera-controls) 3.1 | a camera that follows and turns | MIT | 10 KB | its last release was in 2025 |
| [EZ-Tree](https://github.com/dgreenheck/ez-tree) 1.1 | trees from settings | MIT | 2.9 MB | its pictures of bark and leaves are packed in, so trees are made ahead and saved as models |
| [Spark](https://sparkjs.dev) 2.5 | real places scanned as clouds of color (Gaussian splats) | MIT | 951 KB | draws with the WebGL renderer, and brings a photographed look that few styles share |

## Around The Picture

| Library | For | License | Adds | What to know |
| --- | --- | --- | --- | --- |
| [Rapier](https://rapier.rs) 0.21 | physics in 3D | Apache-2.0 | 1.6 MB | plays the same on every machine, as its docs promise, for one version and bodies added in one order |
| [nipplejs](https://github.com/yoannmoinet/nipplejs) 1.0 | a thumb stick on a touch screen | MIT | 6 KB | the action still stands in the one table of controls ([Every Player Can Play](../gamedev/every-player-can-play.md)) |
| [Anime.js](https://animejs.com) 5.1 | moving the interface | MIT | 18 KB | the browser's own animations come first |
| [ZzFX](https://github.com/KilledByAPixel/ZzFX) 1.4 | short sounds from a row of numbers | MIT | 1 KB | for a prototype, since a sound of the game is found first ([Sounds Are Found Before They Are Made](../gamedev/sounds-are-found-before-they-are-made.md)) |
| [Trystero](https://trystero.dev) 0.27 | play between browsers without a server | MIT | 56 KB | every player's machine learns the others' network addresses, the public relays promise nothing, and strict networks need a paid relay |
| [vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile) 2.3 | a game as one file to hand over | MIT | none | for a prototype, since every picture grows by a third and all of them load before the first frame |

## How The List Is Read

- The size is one import, built with esbuild, minified and gzipped, without three.js itself. The version is the one it was measured at, and the project measures again.
- The license is the one in the package at that version.
- Two whole engines are never taken together.
- The renderer is settled before anything beside three.js is taken ([The Three.js Renderer Is Chosen First](../threejs/the-threejs-renderer-is-chosen-first.md)).

## Sources

- The packages as npm holds them, and the [Rapier docs on determinism](https://rapier.rs/docs/user_guides/javascript/determinism).
- [RFC 8828](https://www.rfc-editor.org/rfc/rfc8828.html), on the addresses a direct connection between browsers shows.

## Related

- [Files Unpack In Memory](files-unpack-in-memory.md)
- [License Beside The File](../gamedev/license-beside-the-file.md)
- [Deterministic Simulation](../gamedev/deterministic-simulation.md)
