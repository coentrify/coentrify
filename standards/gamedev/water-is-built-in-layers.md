# Water Is Built In Layers

Relevant for: a 3D game with water.

Water is a stack of layers, each with a switch of its own and a known sign when it is missing. A blue surface that moves is none of them.

## Why

"The water looks fake" names nothing an agent can fix. A list of layers turns the remark into the one layer that is missing or too strong.

## The Layers

| Layer | What it does | Without it |
| --- | --- | --- |
| Transparency | shows the bed through the surface | water is a painted floor |
| Absorption | takes red out first, so color deepens with depth | deep water looks as clear as a puddle |
| Reflection | mirrors the sky and the shore | water belongs to no place |
| Fresnel effect | mirrors more at a flat angle, and shows the bed from above | water mirrors the same from every side |
| Waves | move the surface itself, so its outline moves | the edge of the water is a ruler |
| Refraction | bends the view of the bed with each wave | the bed lies still under moving water |
| Caustics | throw a moving net of light on the bed | the bed looks dry |
| Fine ripples | break the light up between the waves | the surface looks like gel |
| Sunlight | glints on the ripples | a sunny day looks overcast |
| Foam | gathers where water is churned and where it meets a thing | things look cut into the surface |
| Spray | throws a sheet and drops on a splash | things land without weight |

## Which Ones

- The game's style picks the layers ([The Look Of A Scene](the-look-of-a-scene.md#picked-for-the-style)). A drawn style leaves most of them out ([One Water Wears Many Styles](one-water-wears-many-styles.md)).
- The color comes first: transparency and absorption. Reflection with its Fresnel effect follows, then the waves, then the light, and foam and spray last.
- Reflection and the Fresnel effect are one decision, as are waves and refraction, since each looks wrong without the other.

## When It Looks Off

- Like plastic or gel: the fine ripples and the Fresnel effect.
- Like colored glass: the absorption and the waves.
- Things float above the water: the foam and the ripples around them.
- A bed that seems painted: the refraction and the caustics.

## The Water Answers

- What touches the water makes a ring or a wake, since water that ignores the player reads as a picture.
- What floats reads the same wave heights the picture is drawn from, so nothing bobs against the waves.

## The Check

- Each layer is switched off and on in one still and in one clip, and a layer nobody misses goes.
- The water is seen from the shore and from straight above, since reflection rules the one and the bed the other.
- The cost is measured in the game. A mirrored reflection draws the scene a second time, so it is a graphics setting ([Frame Budget](frame-budget.md)).

## Sources

- [Wobble FX: Realistic Water](https://github.com/dxu/wobble-fx/tree/main/realistic-water), a demo in Three.js with a switch per layer, its code under the MIT license. A game that copies code from it keeps the license beside the code ([License Beside The File](license-beside-the-file.md)).

## Related

- [One Water Wears Many Styles](one-water-wears-many-styles.md)
- [One Wind Moves Everything](one-wind-moves-everything.md)
- [Snow Is Built In Layers](snow-is-built-in-layers.md)
- [Visual Effects](visual-effects.md)
