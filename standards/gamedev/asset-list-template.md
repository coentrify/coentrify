# Asset List Template

A game keeps the design of an asset type in `docs/design/<type>/`: what the type is, its blueprint, which takes the game's style, and the parts its assets share. The assets built from it stand in `docs/assets/<type>/`, a page per asset and nothing else.

## Why

A blueprint is a decision about the game, and an asset is a thing made from it. Kept apart, the design reads as design, and a type's assets stay findable before the next one is made.

## A Type's Design

- `overview.md` says what the type is, and lists its assets under `## Entries`, a line per asset: its link and one line of description.
- `blueprint.md` holds the blueprint and its meta spec.
- A part every asset of the type shares, such as a sound model or a printed part every asset wears, is a page beside them, and every asset links it. A shared part can be an asset in code as well, and stays with its type's design.
- A base that every asset of the type is made from, such as the one body of a character type, is design too, and stands there as a page.
- A simple type with no shared part may keep a single `docs/design/<type>.md`, with its blueprint and its entries.

## The Blueprint

- A blueprint stands under `## Blueprint`: a `- Style:` line that links `style.md`, then what the type adds to the style ([Asset Layers](asset-layers.md)).
- The blueprint's lines: `- Scale:` the size of who uses it, `- Materials:`, `- Decoration:`, `- Reference set:` or none, and `- Meta spec:` the points every entry of the type answers, in four groups: what it is called and whose it is, its outside, its inside, and what it does.
- A point of what it does answers what moves and what sounds, `- Hatch: swings up in a second, with a creak`. None is an answer for either, with its reason.
- Every meta spec holds the point Player Sets in its first group: what of the asset the player can change, `- Player Sets: the name on the hull`. A part the player sets is built to take its value while the game runs, never drawn into the model or its picture.
- The blueprint answers a point itself where the answer holds for every asset of the type, with its reason, `- Doors: none - nothing of the type opens`, and its entries never repeat it. It answers in its own list, above its first subsection, where its guidelines and artistic choices follow ([Blueprint First](game-design-laws-own-style.md#blueprint-first)).
- A point is never named after a blueprint line: Style, Scale, Materials, Decoration, Reference set or Meta spec.
- It links to where the assets are shown together ([Shown Together](game-design-laws-own-style.md#shown-together)).
- A type gets its design, its blueprint and its meta spec before the first asset of it is made. Something new that will come more than once, such as a line of parody car brands, is a type of its own: the first question is what every one of it answers.
- `check-assets.mjs` checks every blueprint against the style, and every asset against its blueprint and its traits ([Asset Layers](asset-layers.md#how-to-apply)).

## The Assets

- `docs/assets/<type>/` holds a page per asset, named as the game names it, and nothing else.
- An asset's page and a part's page each read as a page about one thing ([Docs Are Hierarchical, Explicit And Short](../docs/docs-are-hierarchical-explicit-and-short.md#a-page)): the title, a summary of a line or two, then a section per subject with its captures.
- The docs hold no asset: a page holds the spec and the captures that prove it, and the files stay with the build.

## Every Entry

An asset's fields stand between the summary and the first section, a line each, each answer in a few words. A field with more to say links the section that says it.

- `- For:` its role in play, in a sentence.
- `- Traits:` what the player can do with it, by name, or none ([Asset Traits](asset-traits.md)).
- `- Look:` what sets it apart within the blueprint, its silhouette first.
- `- Where:` the scenes or the areas.
- `- States:` its states by name, the ones its traits need included. Its variants and animations go with them.
- `- Sheet:` the sheet the director picked it from, for an asset with a shape, or none ([Asset Layers](asset-layers.md#the-layers)).
- `- Files:` where the source and the exported asset stand in the build.
- A line per point of the meta spec that its blueprint leaves to it, `- Brand: Rook Motors`. A point left out on purpose reads as none with its reason in a few words, `- Interior: none - seen only from outside`, so it is never taken for a gap. A point still undecided reads as open, and an entry with a sheet leaves no point open.
- A `Brand` or `Maker` answer links its brand's entry, beside the page or from the root of the docs, and the asset takes its emblem from there ([Content Template](content-template.md#the-kinds)).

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
