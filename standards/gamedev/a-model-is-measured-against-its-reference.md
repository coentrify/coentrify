# A Model Is Measured Against Its Reference

Where a 3D model follows a reference picture, code finds the places where the two differ and by how much, and an eye then looks at those places up close.

Relevant for: a 3D model built after a reference picture.

## Why

An agent that looks at its own render finds it close, round after round. A measure names the place and the distance, so the next round has something to change.

## The Same View First

- Both pictures show one view: the same side, height, distance, lens and pose. A measure between two different views says nothing of the model.
- The camera is fitted once, on points that are sure, such as the eyes, the shoulders and the feet, and is then locked. From there on the model alone changes.
- The views of a drawn or generated sheet seldom fit one body. The view that leads is named before the build, and a view that contradicts it is reported, never averaged in.
- A reference with no view to match, such as a photo in another pose, is compared by eye ([Review Every Capture: Close-Ups And References](../behavior/review-every-capture-close-ups-and-references.md)).

## What Is Measured

- The outline: both shapes in plain black and white, and for each part the farthest its edge lies from the reference's edge.
- The proportions: the places and lengths inside the outline, such as the height of the eyes and the width of the mouth, each as a share of the whole height.
- What a change touched: a map of the difference between the model's own renders before and after, in one light, which also shows what moved unasked.

A library such as OpenCV measures all three, and so do a few lines over the pixels.

## What Each Measure Misses

One drawn figure, 1000 pixels tall, changed one way at a time:

| The change | Overlap of the two shapes | Farthest point of the outline | Pixels that differ |
| --- | --- | --- | --- |
| the chin 20 pixels too short | 99.8% | 8 pixels | 0.9% |
| a tuft of hair 30 pixels too tall | 99.9% | 25 pixels | 0.2% |
| an eye 10 pixels out of place | 100% | 0 pixels | 0.2% |
| light from the side, same model | 100% | 0 pixels | 13.3% |
| the camera 10 pixels aside, same model | 85.5% | 10 pixels | 16.3% |

- The overlap is never the score: a wrong chin leaves it whole, and a moved camera sinks it.
- The outline is blind to all that lies inside it, so the proportions are measured beside it.
- A map of differences against a photo or a drawing shows the light first, so it compares two renders alone.

## The Check

- The measure finds a part moved on purpose by a known distance, names its place, and finds nothing between two renders of one model.

## Sources

- [Image 2 Sculpt](https://tympanus.net/codrops/discover/image-2-sculpt/), which also lets no single number stand for quality.

## Related

- [A Model Is Measured Against Its Reference: The Rounds](a-model-is-measured-against-its-reference-the-rounds.md)
- [3D Model Review](3d-model-review.md)
- [Asset Layers: Parts And Stand-Ins](asset-layers-parts-and-stand-ins.md)
- [2D Visual Design](2d-visual-design.md)
