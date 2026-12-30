# The Canvas Has A Pixel Budget

The total of pixels a game draws is capped, and the canvas is stretched from there to the window.

Relevant for: a game drawn on a canvas.

## Why

The cost of a frame grows with its pixels, and the player's window decides how many there are. A cap on the pixel ratio alone leaves the total open: a ratio held at 2 in a window of 2560 by 1440 still draws 14.7 million pixels, seven times a full HD screen.

## How To Apply

- The buffer's size is the canvas's size on the page times `devicePixelRatio`, then scaled down evenly until its total meets the cap.
- The cap comes from the slowest device the game targets, timed in the benchmark scene ([Frame Budget](../gamedev/frame-budget.md)).
- The interface is drawn over the canvas at full sharpness, so text stays crisp while the world is drawn smaller.
- Every buffer that follows the canvas, such as the ones behind bloom or depth, takes its size from the same function, in the same pixels.
- The ratio changes in play, when the player zooms the page or drags the window to another screen. The buffer follows.
- A pattern of fine lines shimmers where the buffer misses the screen's own count by one pixel. A `ResizeObserver` on `device-pixel-content-box` gives the exact count, and a browser without it rounds.

## The Check

- A test opens the game in a large window at a high ratio, reads the width and the height of the drawing buffer, and expects their product under the cap.
- The test reads the buffer itself, never the setting, since a cap that was computed and never applied reads the same.

## Related

- [Frame Budget](../gamedev/frame-budget.md)
- [Fast By Design: Drawing And Loading](../gamedev/fast-by-design-drawing-and-loading.md)
- [Files Unpack In Memory](files-unpack-in-memory.md)
