# Files Unpack In Memory

A picture or a sound is budgeted by the size it unpacks to, since its file says nothing of that.

## Why

A dozen large pictures of one megabyte each fill a gigabyte once they are open. The build looks small, the game runs well on the desk, and a smaller device runs out of memory.

## Pictures

- A PNG, a JPEG or a WebP takes its width times its height times 4 bytes on the graphics card, and a third more with its smaller levels. A picture of 4096 by 4096 takes 89 MB, whatever its file weighs.
- A texture in KTX2 with Basis Universal stays packed on the card, and one file serves every device.
- Of its two ways of packing, UASTC keeps the detail of normal and roughness maps, and ETC1S suits plain color.

## Sounds

- A decoded sound takes 4 bytes for each sample and channel, at the rate of the audio context, never the file's. One minute in stereo at 48,000 samples a second takes 23 MB.
- A short sound is decoded whole, so it plays at once.
- A sound longer than about 45 seconds, such as music or an ambience, streams through a media element.
- A library's audio loader may decode every file whole, as the `AudioLoader` of three.js does, so music takes another way in.

## The Budget

- A script lists each file with the size it unpacks to, read from its header, and adds them up for each level.
- The total has a budget in the workspace docs, set by the target device with the least memory.
- What leaves with a level is freed by hand, since nothing collects what lies on the graphics card. In three.js, disposing a material still leaves its textures.

## The Check

- The script fails a level past its budget.
- A test enters a level, leaves and enters again a few times, and expects the count of textures and geometries to stay level.

## Related

- [Fast By Design: Drawing And Loading](../gamedev/fast-by-design-drawing-and-loading.md)
- [The Canvas Has A Pixel Budget](the-canvas-has-a-pixel-budget.md)
- [Model Surfaces](../gamedev/model-surfaces.md)
