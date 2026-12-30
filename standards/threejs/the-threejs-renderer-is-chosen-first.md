# The Three.js Renderer Is Chosen First

A project settles on `WebGLRenderer` or `WebGPURenderer` before its first custom shader or effect, since neither runs what is written for the other.

## Why

The two draw the same meshes, so the choice looks open until later. By then every shader, every effect and the way the game starts belong to one of them, and are written again for the other.

## The Two

| | `WebGLRenderer` | `WebGPURenderer` |
| --- | --- | --- |
| State | Maintained, with no large feature to come | Called experimental by three.js, where new work goes |
| Custom shaders | GLSL in `ShaderMaterial` and `onBeforeCompile` | Node materials, written in TSL |
| Effects | `EffectComposer` and its passes | `RenderPipeline` and its nodes |
| Start | At once | After `await renderer.init()` |
| Without WebGPU | Runs on WebGL 2 in any case | Falls back to WebGL 2 by itself |

## How To Apply

- The choice is made from what the game will need, such as compute shaders, ambient occlusion or the oldest device it targets, and stands in the workspace docs with its reason.
- A game with no such need takes `WebGLRenderer`, which three.js recommends for WebGL 2.
- An effect the design counts on is found in the pinned release first, for the renderer picked.
- A project on `WebGPURenderer` runs its captures twice, the second time with `forceWebGL: true`, since a player without WebGPU sees the fallback alone.

## A Lost Context

- `WebGLRenderer` builds its own meshes, textures and shaders again after the browser takes the graphics card away. What was drawn once into a render target comes back black, and the game draws it again.
- `WebGPURenderer` stops for good after a loss, in both of its ways of drawing. The game then saves and reloads the page, unless it builds a new renderer itself.
- This is how release 188 behaves, and an update tries both again.

## The Check

- A run prints which way the renderer drew, and a run meant for WebGPU fails when it reads WebGL.
- The two sets of captures of a `WebGPURenderer` project are compared.

## Related

- [Three.js Is Read At Its Release](threejs-is-read-at-its-release.md)
- [The Graphics Context Can Be Lost](../browser-games/the-graphics-context-can-be-lost.md)
- [What An Automated Browser Hides](../browser-games/what-an-automated-browser-hides.md)
