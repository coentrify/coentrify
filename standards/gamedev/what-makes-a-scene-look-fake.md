# What Makes A Scene Look Fake

Relevant for: a 3D game.

"It looks fake" is traced to one sign, the sign to the one thing that is missing, and that one thing is changed.

## Why

"Make it more realistic" makes an agent add everything it knows. The scene gets slower and busier, and the thing that gave it away still stands there.

## The Signs

| What the eye sees | What is missing | Too much of it |
| --- | --- | --- |
| Things float above the floor | soft shade where two things touch, in corners and in gaps | the room looks dirty |
| Every shape looks flat | a light from the side ([Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md)) | long shadows hide the way |
| The scene looks like an office | a second light, warm against cool | two colored lamps on a stage |
| Shade is black paint | the color of the sky in it ([Light Gives A Scene Its Shape](light-gives-a-scene-its-shape.md#shade-has-a-color)) | the whole place is violet |
| A figure looks pasted into the place | the light of the sky, the floor and the walls around it ([The Surroundings Light The Scene](the-surroundings-light-the-scene.md)) | no shade is left, and every form is flat |
| The player melts into the wall behind | light against dark, or a thin bright edge ([What Matters Reads Against Its Background](what-matters-reads-against-its-background.md)) | everyone glows like plastic |
| The floor is wallpaper, or empty | the layers of the ground ([Ground Is Built In Layers](ground-is-built-in-layers.md)) | a floor too busy to read |
| Grass is a carpet, or flickers in stripes | its own layers ([Grass Is Built In Layers](grass-is-built-in-layers.md)) | the grass hides what the player has to find |
| Trees are balls, paper or noise | their own layers ([Trees Are Built In Layers](trees-are-built-in-layers.md)) | a wall of leaves |
| Everything sways on one clock, or each thing its own way | one wind whose gusts cross the scene ([One Wind Moves Everything](one-wind-moves-everything.md)) | a storm on a calm day |
| Metal is gray paint | something to reflect ([Materials Are Proven First](materials-are-proven-first.md#metal)) | everything is a mirror |
| A thing came out of its box today | wear where it really comes ([Model Surfaces](model-surfaces.md#the-wear)) | the same dirt everywhere, which reads as a pattern |
| Boxes are cut from cardboard | an edge that catches the light ([Model Surfaces](model-surfaces.md#the-edges)) | a bar of soap |
| A car or a machine is cast from one lump | the seams between its parts ([Model Surfaces](model-surfaces.md#the-seams-between-parts)) | a toy made of blocks |
| Bolts and grooves are stickers from the side | shape, where the outline changes ([A Detail Is Shape, A Map Or A Decal](a-detail-is-shape-a-map-or-a-decal.md)) | tiny parts that flicker from afar |
| Every wall is the same wall | marks of what happened there ([A Decal Shows What Happened](a-decal-shows-what-happened.md)) | one large stain |
| Nobody ever lived in the room | small things that somebody left ([Clutter Tells Who Was There](clutter-tells-who-was-there.md)) | a flea market |
| From afar every prop is a box | an outline of its own ([A Model Is Known By Its Outline](a-model-is-known-by-its-outline.md)) | a street of caricatures |
| A face stares, and nobody is there | a wet eye under a lid ([Modeling Character Features](modeling-character-features.md#the-eyes)) | eyes of glass |
| Leaves, ears and cloth are board | light that comes through what is thin | the whole body is a lamp |
| Lava and lamps are orange paint | their light on what stands near, then a halo | the screen turns to milk |
| Mountains stand in the backyard | air in between, in the color of the sky ([Depth Cues](depth-cues.md)) | a dirty window |
| The air of a quiet place stands still | a few things that drift ([What Drifts In The Air](what-drifts-in-the-air.md)) | a snow globe |
| A giant is a toy | something of a known size beside it ([Depth Cues](depth-cues.md#size)) | a crowd nobody looks past |
| Windows are yellow stickers | rooms behind the glass, some lit, some dark, some behind a curtain | every lamp on at once |
| Water or snow is colored floor | its own layers ([Water Is Built In Layers](water-is-built-in-layers.md), [Snow Is Built In Layers](snow-is-built-in-layers.md)) | the layer that shouts |

## How To Apply

- Somebody who did not make the scene names the first thing that gives it away. The table says where to look, and one thing is changed at a time.
- The change is shown on and off, side by side, from the player's camera ([The Look Of A Scene](the-look-of-a-scene.md#judging-it)).
- The art style decides first ([Game Flavors: Art Style](game-flavors-art-style.md)). Shade where things touch, a light from the side, two colors of light, haze and size help nearly every 3D style. Fine wear, wet eyes and rooms behind glass belong to a detailed one.
- Rooms behind glass are drawn by the window's own shader and never built (interior mapping), so a street of them costs little.
- A blurred background belongs to a close shot in which the player does nothing, such as a scene of the story. While the player acts, everything the player has to see is sharp.

## A Before And After From Elsewhere

- Two pictures side by side teach which sign to look for, and are never a reference to build from. The second one often changes more than its caption says.
- A list of twenty tricks is a list of signs. A scene takes the few it needs, never all twenty.
- A number on such a card, such as a percentage of gray, held for one picture at most. The game's own scene sets its own.
- Code on such a card is worked through before it is used, since a card can warn of a mistake and make it in its own lines.

## Sources

- [Tricks That Make 3D Games Look Real](https://x.com/cryptowluha/status/2138267182588911958), twenty cards with a before, an after and a common mistake each, the start of the table.
- [10 Tricks That Make Indie 3D Look Pro](https://x.com/Kong_Hank/status/2138581990542868943), ten more, on shade, light edges, grass and the air.
- [10 Stylized Foliage, Grass And Wind Tricks](https://x.com/Kong_Hank/status/2138970278717804911), ten more.
- [Interior Mapping](https://gamedeveloper.com/programming/interior-mapping-rendering-real-rooms-without-geometry), Joost van Dongen, on rooms drawn behind flat glass.

## Related

- [The Look Of A Scene](the-look-of-a-scene.md)
- [A Suggestion Is A Signal](../behavior/a-suggestion-is-a-signal.md)
- [What Agents Get Wrong In A Game](what-agents-get-wrong-in-a-game.md)
