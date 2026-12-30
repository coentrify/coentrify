# Three.js Is Read At Its Release

Code for three.js is written from the source and the guides of the release the project pins, never from memory.

## Why

Nearly every release renames or removes something, and what an agent remembers mixes many of them. An import that is gone fails at once. A property that is gone is set in silence, and a default that changed only makes the picture darker or flatter.

## Where To Look

- `package.json` pins the release exactly, and every add-on comes from the same package, under `three/addons/`.
- The [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide) is read from the release an agent remembers up to the pinned one.
- The pinned package holds its own answer: `node_modules/three/src` for the library, `node_modules/three/examples/jsm` for the add-ons.
- The [notes three.js writes for language models](https://threejs.org/docs/llms.txt) name the outdated patterns, for the latest release alone.
- An example or an answer found elsewhere is judged by the release it was written for. One that names none counts as old.

## Signs Of Old Code

| Old | At The Release | Since |
| --- | --- | --- |
| `outputEncoding`, `texture.encoding` | `outputColorSpace`, `texture.colorSpace` | r152 |
| Tone mapping left to the renderer behind an `EffectComposer` | `OutputPass` as the step that maps tones and color | r155 |
| `RGBELoader` | `HDRLoader` | r180 |
| `PCFSoftShadowMap` | `PCFShadowMap`, soft by itself | r182 |
| `Clock` | `Timer` | r183 |
| `PostProcessing` | `RenderPipeline` | r183 |
| `SSAOPass`, `GTAOPass`, `SSRPass` | Gone from `WebGLRenderer`, with nodes for `WebGPURenderer` | r188 |

## Moving To A New Release

- An update is a change of its own, never a side effect of a feature.
- An update takes at most ten releases at a time, since a warning about an old name lasts that long.
- The same captures are taken before and after, and looked at side by side. Releases 155, 181 and 188 each changed how lit materials look, with no error.

## The Check

- The browser's console holds no warning from three.js after a run through the game.

## Related

- [The Three.js Renderer Is Chosen First](the-threejs-renderer-is-chosen-first.md)
- [Research What No Standard Covers](../behavior/research-what-no-standard-covers.md)
- [Model Surfaces](../gamedev/model-surfaces.md)
