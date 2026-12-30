# Antialiasing

How a game chooses its antialiasing per graphics setting, scene or film: from a moving clip and a flicker count, never from stills alone.

## Why

Detail narrower than a pixel at range, such as grass tips, foliage edges and wires, shimmers as the camera moves, in a way no still shows.

## The Choice

- Thin detail is mended at its source first: a wire is drawn thicker with distance, slats become a texture, and grass fades out. The filter is chosen for what is left.
- The choice is made on a clip of a walk and a turn, with a count of the pixels that flicker from frame to frame ([Captures And Reels](captures-and-reels.md#clips)).
- Post-process antialiasing, such as SMAA or FXAA, smooths a speck differently each frame, and can add to the shimmer.
- Low multisampling does not hold such detail still.
- Temporal antialiasing usually holds it still, at some softness, so the still picture's sharpness is measured beside the clip, and a light sharpen may restore it.
- A project with a flicker counter gates its default setting on the count.

## Related

- [Light And Shadows](light-and-shadows.md)
- [Captures And Reels](captures-and-reels.md)
