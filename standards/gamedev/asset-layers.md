# Asset Layers

A game's assets are decided in layers, the way a feature goes from its spec to its use cases, its specs and its code: the style, the blueprint of a type, the traits of an asset, its spec, its sheet and its files. Each layer takes what the layer above decided, and adds only its own.

## Why

Assets made one prompt at a time differ in style and in scale. Decided in layers, assets share their choices and fit together, and one style connects them all.

## The Layers

- The style - the look of the whole game, in `docs/design/style.md`, set by the style sample ([Game Phases: Design](game-phases-design.md#first-playable)) and starting from an Art Style pick ([Game Flavors: Art Style](game-flavors-art-style.md)). Every blueprint links the style.
- The blueprint - what a type adds to the style, in its type's design, with its config beside it, the choices each of its models makes ([Blueprint First](game-design-laws-own-style.md#blueprint-first)).
- The traits - what the player can do with an asset, picked from a catalog, like the use cases of a feature ([Asset Traits](asset-traits.md)).
- The spec - a model's answers to every config up its chain, given before its sheet is drawn ([Asset List Template](asset-list-template.md)): its states, animations and sounds, which cover what its traits need, and for an asset with a shape its measurements, kept as data.
- The sheet - for an asset with a shape, its views drawn from its spec's measurements, front, side and back, in a few options where the choice is open, for the director to pick.
- The files - the asset itself, made from every layer above. A 3D model is built from its sheet's measurements, and its build fails when the two drift apart.

## One Dimension At A Time

- An asset grows one dimension at a time: its spec's numbers, its sheet's flat views, then its model, each picked and checked before the next.
- The sheet draws the asset's front, side and back as technical drawings, measured from its spec, so a proportion or a part that does not fit shows on paper before the model is built.
- Each step is a stair. A flaw found on a step goes back to the step that made it, where it costs least to fix.
- A 2D asset climbs the same stairs to its flat views, and its drawing is made from them.

## The Style

- Realism - from cartoony to realistic.
- Detail - from low poly or few pixels to high detail.
- Palette - the colors, from bright to muted.
- Materials - the material language the assets share, and the library of the materials and textures the game uses, each proven before an asset wears it ([Materials Are Proven First](materials-are-proven-first.md)).
- Light - how the world is lit.
- References - what the style draws on, and the style sample.
- Layers - a style with a look of its own is taken apart into what makes it, such as the line, the shading, the grain, the lens and the palette, each with its technique and a number read off the picked picture. "Stronger" is then a question about one layer.

## The Taste

- The game's taste is the director's, recorded so the agent picks the way the director would: per kind, what fits and what does not, each with its reference and its reason, in `docs/design/taste.md` beside the style.
- The taste page starts before the first asset, from the picks and remarks the log holds already.
- A round of concepts is where most of the taste comes from ([Concepts Come Before The Design](../behavior/concepts-come-before-the-design.md)).
- A pick the director keeps, overturns or gives joins the taste under its kind, with its reason.
- Before it picks references for an asset, the agent reads the taste for the asset's kind ([Design By Decomposition](../behavior/design-by-decomposition.md#references)).
- A taste point that holds for a whole type or the whole game moves up to the blueprint or the style, the highest layer it holds for.

## The Test World

- An asset is made and checked in the test world first: a flat, neutral level with the game's camera, light and style, where the assets of a type stand in a row beside a human-sized reference. In a 2D game the test world is a test scene.
- A character is walked in the test world, and a vehicle driven, so scale and motion are checked before the asset is placed.
- A 3D asset passes the sweeps of [3D Model Review](3d-model-review.md) in the test world: its views, its parts against their references, its joints, its round and small parts, and its faces.
- An asset that takes something from its place, such as a mirror, a light or a sound, is looked at in the places it can come to before it lands ([A Part Names What It Touches](../behavior/a-part-names-what-it-touches.md#a-place-is-touched-too)).
- An asset is placed in the world once it passes in the test world, and a capture from there stands as the proof in its ticket's Done part ([Captures And Reels](captures-and-reels.md)).
- The made asset's references stand on its page in the docs, where the check against its source is seen. The Done part shows the made asset alone ([The Done Part](../tickets-workflow/the-done-part.md)).
- An asset is scored in the test world beside the yardstick of its type ([Quality Has A Number](../behavior/quality-has-a-number.md)).
- The test world stands from the style sample on, and serves every asset type.

## How To Apply

- A choice belongs on the highest layer it holds for. A blueprint never repeats the style or one above it, and a model never repeats a blueprint on its chain.
- Each point the director makes in a review round shows where a result missed the director's intent. A point that would come back on other assets becomes a rule on the highest layer it holds for, such as the style, a type's blueprint or a process, weighed the way a rule is ([Always Make No Mistakes](../behavior/always-make-no-mistakes-a-rule-or-a-check.md#the-cost-of-a-rule)).
- A point that holds for one asset alone stays on its ticket. A choice or a conflict a point raises goes to the director, and a mistake no rule is worth stays an incident.
- Before it reports, a builder checks an asset against the rules of every layer above it.
- An asset is designed as a tree of parts from its approach and its references, each part decided against its parent and its children ([Design By Decomposition](../behavior/design-by-decomposition.md)). The asset's ticket holds its approach, its references and its part tree in its Solution before the build, each part with its why and its qualities, and each leaf with its material and texture, and a hygiene check fails a ticket that builds or reworks an asset without its part tree.
- A part takes a material or a texture the style's library holds first, and a new one is made for the library by itself ([A Base Is Made With The Same Care](../behavior/a-base-is-made-with-the-same-care.md)).
- The instruction that makes an asset, a prompt or a brief, is written from its layers: the style, the blueprint, the traits, and the qualities and characteristics it aims for, focused on that one asset.
- What an asset sits on is accepted before the asset is judged: the face before its beard, the room before its chair. A beard is made for the face it sits on, in the detail that face has, and its page names what holds between the two ([A Part Names What It Touches](../behavior/a-part-names-what-it-touches.md)).
- A layer can be picked from flavors, where flavors for it exist ([Game Flavors](game-flavors.md)).
- A blueprint can draw on a reference set, such as the buildings of one real town ([References Stay References](game-design-laws-own-style.md#references-stay-references)).
- `node node_modules/coentrify/src/tools/scripts/check-assets.mjs` checks the chain: the style fills its fields, every top blueprint links it and fills its lines, every kind's blueprint links its family's, every trait exists, every model answers the configs up its chain under its `## Config`, its states cover its traits, and its page shows no more captures than its set names.

## Related

- [Build In Passes](../behavior/build-in-passes.md)
- [Asset Layers: Parts And Stand-Ins](asset-layers-parts-and-stand-ins.md)
- [Asset List Template](asset-list-template.md)
- [Asset Traits](asset-traits.md)
- [Blueprint First](game-design-laws-own-style.md#blueprint-first)
- [Game Flavors](game-flavors.md)
