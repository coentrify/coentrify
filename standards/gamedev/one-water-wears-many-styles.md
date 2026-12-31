# One Water Wears Many Styles

Relevant for: a 3D game with stylized water.

Stylized water is the same water with other settings. Cartoon, lava and ice come from one shader and one wave simulation, and a style is a short list of the settings it changes.

## Why

A shader per style is built, fixed and tuned once per style. One shader with named settings lets a style be found by moving sliders, in minutes, with the result in view.

## How To Apply

- The settings are few, and each is named for what it does to the picture, such as absorption or emission.
- A style lists only what differs from the default, and stands in the game's style beside its colors ([A Few Before Many](../behavior/a-few-before-many.md)).
- A style is found on a page with a slider per setting, where the director can move them too.
- Most styles start by turning things down. Reflection, fine ripples and highlights are what make water look real, so a drawn look lowers them first.
- The colors are changed after the settings, since a new color on realistic water is only tinted realistic water.

## The Foam At The Shore

- Foam in a drawn style has a hard edge, broken up by a pattern that moves. A soft edge reads as mist.
- The foam stands where the water is shallow, measured straight down. Measured along the view, which is cheaper, the line grows and shrinks as the camera turns, so its width is then set against the view.
- A second, thinner line that runs toward the shore makes the water arrive.

## Recipes

Each starts from realistic water ([Water Is Built In Layers](water-is-built-in-layers.md)), then changes its colors.

| Style | Turn up | Turn down |
| --- | --- | --- |
| Cel-shaded | caustics drawn on the surface | transparency, reflection, ripples, highlights |
| Woodblock print | contour lines, absorption | reflection, ripples, highlights |
| Pixelated | pixel size, caustics on the surface, absorption | reflection, ripples, highlights |
| Glowing plankton | emission on steep ripples | highlights |
| Synthwave | caustics on the surface, emission | the unevenness of the caustics, transparency, ripples, highlights |
| Lava | caustics on the surface, emission, a floating crust | transparency, reflection, flow speed, ripples, highlights |
| Ice | caustics on the surface, absorption, floating snow | flow speed, reflection, ripples |
| Swamp | absorption, floating plants | flow speed, ripples, highlights |

## The Pattern Behind It

- One pattern does several jobs. The net of light on the bed becomes foam in a cartoon, cracks in ice and glowing seams in lava.
- The same way of working holds for any surface with several looks, such as sand, grass or clouds.

## Sources

- [Wobble FX: Stylized Water](https://github.com/dxu/wobble-fx/tree/main/stylized-water), a demo with a slider per setting, and the source of the recipes, its code under the MIT license.

- [10 Tricks That Make Indie 3D Look Pro](https://x.com/Kong_Hank/status/2138581990542868943), on foam with a hard edge and a second line.

## Related

- [Game Flavors: Art Style](game-flavors-art-style.md)
- [License Beside The File](license-beside-the-file.md)
- [Water Is Built In Layers](water-is-built-in-layers.md)
