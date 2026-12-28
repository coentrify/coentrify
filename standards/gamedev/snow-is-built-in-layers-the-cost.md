# Snow Is Built In Layers: The Cost

Relevant for: a 3D game with snow.

What snow costs per frame, and how it is kept cheap. The layers themselves are in [Snow Is Built In Layers](snow-is-built-in-layers.md).

## Why

A demo of snow has the whole frame to itself. A game has a world to draw beside it.

## How To Apply

- The whole stack at full quality can fill a frame by itself, on a fast machine too. Each layer is measured in the game, and the costly ones are graphics settings ([Frame Budget](frame-budget.md)).
- Tracks and light are worked out on a map of the ground seen from above, and only where something changed, so they cost the same at any screen size.
- Grain and glints are drawn near the camera alone.

## An Example Of The Cost

The Wobble FX demo, by its maker's own measure on an Apple M5 Max, takes 11.5 ms a frame at full quality with a still scene, and 15.3 ms in a strong wind. A frame at 60 a second has 16.7 ms. The demo's phone setting takes 3.3 ms on the same machine, with about a sixth of the glints and flakes.

## Sources

- [Wobble FX: Snow](https://github.com/dxu/wobble-fx/tree/main/snow), its notes on speed.

## Related

- [Snow Is Built In Layers](snow-is-built-in-layers.md)
- [Frame Budget](frame-budget.md)
