# Light And Shadows

How a scene's lights are set up so their shadows draw a clean, still edge, and how a shadow is judged apart from what it falls on.

## Why

A shadow edge that steps or swims reads as a fault in the whole picture, and a flicker blamed on the shadows sends the fix to the wrong place.

## The Setup

- A soft light, one with an angular size above zero, is drawn only under a high soft-shadow filter, since a low filter steps its edge.
- The nearest shadow cascade stays shallow, tens of meters at most, so the edges near the camera keep their resolution.
- A shadow-casting light moves in rare small steps, never a little every frame, since every move redraws the shadow maps and makes them swim.
- A project's graphics settings check can refuse a soft light under a low filter and a nearest cascade past its limit.

## The Judging

- A shadow edge is judged on a crop 10 to 20 meters out, enlarged four times with no smoothing.
- Flicker is judged on a clip of a walk and a turn with the light still, drawn once with shadows and once without ([Antialiasing](antialiasing.md)).
- Only the flicker beyond the difference between the two clips is blamed on the shadows.

## Related

- [Antialiasing](antialiasing.md)
- [Captures And Reels](captures-and-reels.md)
- [Frame Budget](frame-budget.md)
