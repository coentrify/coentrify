# Ground Is Built In Layers

Relevant for: a 3D game with ground the player sees up close.

Ground is a stack of layers, each with a switch of its own and a known sign when it is missing. One texture laid over a plane is none of them.

## Why

Ground often fills more of the picture than anything else. "The ground looks boring" names nothing an agent can fix, and a list of layers does.

## The Layers

| Layer | What it does | Without it |
| --- | --- | --- |
| Relief | stones stand up and joints sink, for the light to catch | the ground is wallpaper |
| Broken repeat | turns, mirrors or shifts each tile of the texture | the same bright stone shines in rows |
| Large patches | lighter and darker areas, many tiles wide | the ground is one color to the horizon |
| Seams | dirt, moss or grass where the ground meets a wall or a post | things stand on it like on a table |
| Small things | pebbles, twigs, leaves and flowers | the ground was swept this morning |
| Clusters | small things thick in one spot and thin in the next | nature is planted in rows |
| Wind | moves what grows, in gusts that cross the field ([One Wind Moves Everything](one-wind-moves-everything.md)) | a field is a photograph |
| Rain | darkens the ground, stands in the low spots and draws out the lamps ([Wet Ground](ground-is-built-in-layers-wet-ground.md)) | rain falls and nothing gets wet |
| Tracks | press the ground down under feet and wheels, and fade | nobody has any weight |

## Which Ones

- The game's style picks the layers ([The Look Of A Scene](the-look-of-a-scene.md#picked-for-the-style)). A flat style may want large patches and clusters alone.
- Large patches, the broken repeat and the seams come first, since small things never hide a pattern.
- A larger texture is no cure for a repeat, since the pattern stays and only gets blurry.
- Tracks and their fading are one decision ([Snow Is Built In Layers](snow-is-built-in-layers.md#which-ones)).
- Grass is a stack of its own ([Grass Is Built In Layers](grass-is-built-in-layers.md)), and so is a tree ([Trees Are Built In Layers](trees-are-built-in-layers.md)).
- A thing that never moves can take a little of the ground's color at its foot. A thing the player can lift keeps its own, since the stain would go along.
- The place decides what lies there. Leaves lie under a tree, and gravel lies beside a road.

## When It Looks Off

- Like a carpet: the relief and the large patches.
- Like a pattern: the broken repeat, then something over its worst spot, such as moss or a crack.
- Too busy: the small things around whatever the player has to find.

## The Cost

- Small things are drawn near the camera and culled by cells ([Levels Of Detail](levels-of-detail.md#scatter)).
- Breaking the repeat reads the texture more than once at every point, so it is measured on the slowest device ([Frame Budget](frame-budget.md)).

## The Check

- Each layer is switched off and on in one still from the player's eyes and in one from high above, where a repeat shows first. A layer nobody misses goes.

## Sources

- [Texture Repetition](https://iquilezles.org/articles/texturerepetition), Inigo Quilez, three ways to break a repeat, with their cost.

## Related

- [Ground Is Built In Layers: Wet Ground](ground-is-built-in-layers-wet-ground.md)
- [What Makes A Scene Look Fake](what-makes-a-scene-look-fake.md)
- [Water Is Built In Layers](water-is-built-in-layers.md)
- [Dequantization](game-design-laws-own-style.md#dequantization)
