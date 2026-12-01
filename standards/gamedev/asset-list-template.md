# Asset List Template

A game keeps one list per asset type in its docs, `docs/assets/<type>.md`. A list opens with the type's blueprint, which takes the game's style, and holds an entry per asset built from it.

## Why

Assets of one kind come from one blueprint and are shown together, so the list is where a style is judged and where an agent looks before it makes another.

## The List

- It opens with `## Blueprint`: a `- Style:` line that links `style.md`, then what the type adds to the style ([Asset Layers](asset-layers.md)).
- The blueprint's lines: `- Scale:` the size of who uses it, `- Materials:`, `- Decoration:`, `- Reference set:` or none, and `- Meta spec:` the points every entry of the type answers, in four groups: what it is called and whose it is, its outside, its inside, and what it does.
- A point of what it does answers what moves and what sounds, `- Hatch: swings up in a second, with a creak`. None is an answer for either, with its reason.
- Every meta spec holds the point Player Sets in its first group: what of the asset the player can change, `- Player Sets: the name on the hull`. A part the player sets is built to take its value while the game runs, never drawn into the model or its picture.
- The blueprint answers a point itself where the answer holds for every asset of the type, with its reason, `- Doors: none - nothing of the type opens`, and its entries never repeat it. Its guidelines and artistic choices follow ([Blueprint First](game-design-laws-own-style.md#blueprint-first)).
- It links to where the assets are shown together ([Shown Together](game-design-laws-own-style.md#shown-together)).
- It holds an entry per asset, under its own heading, named as the game names it.
- A type gets its list, its blueprint and its meta spec before the first asset of it is made. Something new that will come more than once, such as a line of parody car brands, is a type of its own: the first question is what every one of it answers.
- `check-assets.mjs` checks every list against its style, its blueprint and the traits of its entries ([Asset Layers](asset-layers.md#how-to-apply)).

## Every Entry

- `- For:` its role in play, in a sentence.
- `- Traits:` what the player can do with it, by name, or none ([Asset Traits](asset-traits.md)).
- `- Look:` what sets it apart within the blueprint, its silhouette first.
- `- Where:` the scenes or the areas.
- `- States:` its states by name, the ones its traits need included. Its variants and animations go with them.
- `- Sheet:` the sheet the director picked it from, for an asset with a shape, or none ([Asset Layers](asset-layers.md#the-layers)).
- `- Files:` the source and the exported asset.
- A line per point of the meta spec that its blueprint leaves to it, `- Brand: Rook Motors`. A point left out on purpose reads as none with its reason in a few words, `- Interior: none - seen only from outside`, so it is never taken for a gap. A point still undecided reads as open, and an entry with a sheet leaves no point open.
- A `Brand` or `Maker` answer links its brand's entry, and the asset takes its emblem from there ([Content Template](content-template.md#the-kinds)).

## Starter Meta Specs

A type's meta spec starts from its starter, generic and fitted to what the type does, and grows with what the game needs.

- Character - Name and Role. Outfits. Wants, Relation to the player ([Game Design Laws: Companions](game-design-laws-companions.md)) and Voice. Idle, Walk, Talk and Reaction.
- Building - Name and Sign. District, Footprint ([Wayfinding](wayfinding.md)) and Exterior. Interior. Doors and Lights.
- Vehicle - Brand, Model, Emblem and Plates. Exterior. Interior, Seats and Cargo. Ignition, Accelerating, Top Speed, Braking, Driving, Lights and Horn.
- Machine, such as a furnace or a mill - Name and Maker. Exterior. Input and Output. Start, Working, Finish and Stop.
- Outfit - Wearer and Slot. Exterior. Earned ([Earned Progress](game-design-laws-progress.md#earned-progress)). Motion.
- Decor - Variants. Areas and Density ([Contrast](game-design-laws-world.md#contrast)). Moves ([Alive World, Static Actions](game-design-laws-ui.md#alive-world-static-actions)) and Touch.
- Prop - Exterior. Touch ([The World Reacts](game-design-laws-world.md#the-world-reacts)), Pick Up and Use.
- Another type writes its own, in the same four groups.

## Related

- [Asset Layers](asset-layers.md)
- [Asset Traits](asset-traits.md)
- [Own Icons](own-icons.md)
- [Game Design Laws: Own Style](game-design-laws-own-style.md)
