# Asset List Template

A game keeps the design of an asset type in `docs/design/<type>/`: what the type is, its blueprint, which takes the game's style, its config, the parts its assets share, and a page per model. A family nests its kinds, each a folder of the same shape.

## Why

A model stands beside the design it answers, so the two read together. Each level holds only what it adds, so a choice is made once, at the highest level it holds for.

## A Type's Design

- A type is a folder, `docs/design/<type>/`, and every level of it holds the same pages.
- `overview.md` says what the level is, and lists its kinds under `## Kinds` and its models under `## Models`, a line each: its link and one line of description.
- `blueprint.md` holds the blueprint: what every one of the level is and does by default, like a class.
- `config.md` holds the config: the choices each model of the level makes, answered on the model's own page.
- `models/` holds a page per model.
- A part every model of the level shares, such as a sound set or a printed part every model wears, is a page beside them, and every model links it. A shared part can be an asset in code as well, and stays with the design.
- A base that every model of the level is made from, such as the one body of a character type, is design too, and stands there as a page.

## Families And Kinds

- A family nests its kinds as folders: `docs/design/vehicles/` holds its overview, blueprint and config, and `docs/design/vehicles/cars/` adds its own.
- A kind's blueprint opens with `- Family:`, a link to the blueprint one level up, and holds only what the kind adds.
- A blueprint never repeats one above it, and a model answers every config up its chain.
- A kind with no choices of its own has no `config.md`.
- A part stands at the highest level that shares it, and moves up once a second kind shares it.

## The Blueprint

- A blueprint stands under `## Blueprint`. A type's top blueprint opens with `- Style:`, a link to `style.md`, then what the type adds to the style ([Asset Layers](asset-layers.md)).
- The top blueprint's lines: `- Scale:` the size of who uses it, `- Materials:`, `- Decoration:` and `- Reference set:` or none.
- A blueprint answers a point of a config on its chain where the answer holds for every model below it, with its reason, `- Doors: none - nothing of the kind opens`, and its models never repeat it. The blueprint answers in its own list, above its first subsection, where its guidelines and artistic choices follow ([Blueprint First](game-design-laws-own-style.md#blueprint-first)).
- A top blueprint links to where the models are shown together ([Shown Together](game-design-laws-own-style.md#shown-together)).
- A type gets its design, its blueprint and its config before its first model is made. Something new that will come more than once, such as a line of parody car brands, is a type of its own: the first question is what every one of it answers.

## The Config

- A config stands under `## Config`: a line per point, `- Paint`, with a few words after a dash where the name needs them.
- A type's config starts from its starter, generic and fitted to what the type does, and grows with what the game needs ([Asset List Template: Starter Configs](asset-list-template-starter-configs.md)).
- A config's points are grouped in four, under a `###` heading each: Identity for what it is called and whose it is, Outside, Inside, and Behavior for what it does.
- A point of Behavior is answered with what moves and what sounds, `- Hatch: swings up in a second, with a creak`. None is an answer for either, with its reason.
- A type's top config holds the point Player Sets under Identity: what of the model the player can change, `- Player Sets: the name on the hull`. A part the player sets is built to take its value while the game runs, never drawn into the 3D model or its picture.
- A point is never named after a blueprint line: Family, Style, Scale, Materials, Decoration or Reference set.

## The Models

- A model's page stands in its level's `models/`, named as the game names it.
- A model's page and a part's page each read as a page about one thing ([Docs Are Hierarchical, Explicit And Short](../docs/docs-are-hierarchical-explicit-and-short.md#a-page)): the title, a summary of a line or two, then a section per subject with its captures.
- The docs hold no asset: a page holds the spec and the captures that prove it, and the files stay with the build.
- `check-assets.mjs` checks every blueprint and config, and every model against its chain and its traits ([Asset Layers](asset-layers.md#how-to-apply)).

## Every Model

A model's fields stand between the summary and the first section, a line each, each answer in a few words. A field with more to say links the section that says it.

- `- For:` its role in play, in a sentence.
- `- Traits:` what the player can do with it, by name, or none ([Asset Traits](asset-traits.md)).
- `- Look:` what sets it apart within its kind, its silhouette first.
- `- Where:` the scenes or the areas.
- `- States:` its states by name, the ones its traits need included. A model's variants and animations go with them.
- `- Sheet:` the sheet the director picked it from, for an asset with a shape, or none ([Asset Layers](asset-layers.md#the-layers)).
- `- Files:` where the source and the exported asset stand in the build.
- A line per point of every config up its chain that no blueprint on the chain answers, `- Brand: Rook Motors`. A point left out on purpose reads as none with its reason in a few words, `- Interior: none - seen only from outside`, so it is never taken for a gap. A point still undecided reads as open, and a model with a sheet leaves no point open.
- A `Brand` or `Maker` answer links its brand's entry, beside the page or from the root of the docs, and the model takes its emblem from there ([Content Template](content-template.md#the-kinds)).

## The Process

- How an asset is made, its numbers, its sheet and its 3D model, is a page in the workspace docs: a general one per family and a specific one per kind, such as `docs/workspace/vehicle-process.md` and `docs/workspace/car-process.md`.
- The design pages state the thing alone ([Docs State Knowledge](../docs/docs-state-knowledge.md#the-product-alone)).

## Related

- [Asset List Template: Starter Configs](asset-list-template-starter-configs.md)
- [Asset Layers](asset-layers.md)
- [Asset Traits](asset-traits.md)
- [Own Icons](own-icons.md)
- [Game Design Laws: Own Style](game-design-laws-own-style.md)
