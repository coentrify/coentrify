# The Graphics Context Can Be Lost

A game survives the browser taking the graphics card away, and brings the same picture back.

Relevant for: a game drawn with WebGL or WebGPU.

## Why

The browser may take the card back at any moment, such as after sleep, a driver update or a while in the background. Everything on the card is gone, and a game that never noticed plays on behind a black canvas.

## How To Apply

- With WebGL, the handler of `webglcontextlost` calls `preventDefault()`. Without that call the browser never gives the context back.
- After `webglcontextrestored`, every texture, buffer, shader and render target is made again.
- With WebGPU, the promise `device.lost` resolves. The old device never returns, so the game asks for a new adapter and a new device, and builds everything on them.
- A library may do all of this, a part of it or nothing, so what it does is tried before the game leans on it ([The Three.js Renderer Is Chosen First](../threejs/the-threejs-renderer-is-chosen-first.md#a-lost-context)).
- A picture drawn once and kept, such as a baked map, paint on a wall or the fog on a minimap, is known to the game alone. The game keeps what it was made from, such as a seed or a list of strokes, and draws the picture again.
- The game pauses at the loss and goes on once the picture stands.
- Where no context comes back, the game saves and offers to reload.
- A context asked for with `powerPreference: "high-performance"` is likelier to be lost in the background, so only a game that needs the stronger card asks for one.

## The Check

- A test loses the context on purpose with `loseContext()` and `restoreContext()` of the extension `WEBGL_lose_context`.
- With WebGPU, a test calls `device.destroy()`. The loss then gives `destroyed` as its reason, which a library such as three.js skips as meant, so the test makes the game treat it as a real loss.
- By hand, `about:gpucrash` opened in another tab of Chrome loses both kinds for real.
- The loss is tried while loading, in play and in a menu.
- The picture before the loss and the picture after are compared, in a scene that holds every kind of kept picture.

## Related

- [Easy Pause](../gamedev/game-design-laws-experience.md#easy-pause)
- [Browser Saves](browser-saves.md)
