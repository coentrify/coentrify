# Three.js Compiles For What It Draws Into

Shaders are compiled before play with the same target, lights and shadows that play will use, since three.js builds another shader for each mix of them.

Relevant for: a game drawn with `WebGLRenderer`.

## Why

A bare `compileAsync` ahead of play looks like the whole job. In a game with post-processing it builds shaders for the screen, the first frame builds a second set for the effects' buffer, and the hitch is still there.

## Before Play

- The buffer the world is drawn into during play is bound while compiling: `renderer.setRenderTarget(composer.readBuffer)`, then `compileAsync(scene, camera)`, then the target is set back.
- Compiling covers the scene's own materials alone. Shadows and each effect build theirs at their first frame.
- One full frame is therefore drawn through the real path behind the loading screen, with one of each material and effect in view. A mesh outside the camera's view is skipped, and its shader waits for play.
- Compiling uploads no texture. `renderer.initTexture` does, ahead of the first use.

## In Play

- The number of visible lights of each kind, the lights and meshes that cast shadows, and the fog are part of the shader. Adding, hiding or removing a light in play rebuilds every lit material the first time.
- A light that comes and goes, such as a muzzle flash, stands in the scene from the start with its intensity at 0, and only the intensity moves.
- Each light that stands ready still costs every lit pixel, so a few are shared by all flashes.

## The Check

- `renderer.info.programs.length` is read when play starts, and again after a run that fires every effect, every light and every enemy. The two are equal.
- The check fails once with a light added in play.

## Related

- [Fast By Design: Drawing And Loading](../gamedev/fast-by-design-drawing-and-loading.md)
- [The Three.js Renderer Is Chosen First](the-threejs-renderer-is-chosen-first.md)
- [Frame Budget](../gamedev/frame-budget.md)
