# Asset List Template

A game keeps the design of an asset type in `docs/design/<type>/`: what the type is, its blueprint, which takes the game's style, its config, the parts its assets share, and a page per model. A family nests its kinds, each a folder of the same shape as the family's.

## Why

A model stands beside the design it answers, so the two read together. Each level holds only what it adds, so a choice is made once, at the highest level it holds for.

## A Type's Design

- A type is a folder, `docs/design/<type>/`, and every level of it holds the same pages.
- `overview.md` says what its level is, and lists its kinds under `## Kinds` and its models under `## Models`, a line each: its link and one line of description.
- `blueprint.md` holds the blueprint: what every one of its level is and does by default, like a class.
- `config.md` holds the config: the choices each model of its level makes, answered on the model's own page.
- `models/` holds a page per model ([Asset List Template: Models](asset-list-template-models.md)).
- A part every model of a level shares, such as a sound set or a printed part every model wears, is a page in the level's folder, and every model links it. A shared part can be an asset in code as well, and stays with the design.
- A base that every model of a level is made from, such as the one body of a character type, is design too, and stands in the level's folder as a page.

## Families And Kinds

- A family nests its kinds as folders: `docs/design/vehicles/` holds its overview, blueprint and config, and `docs/design/vehicles/cars/` adds its own.
- A kind's blueprint opens with `- Family:`, a link to the blueprint one level up, and holds only what the kind adds.
- A blueprint never repeats one above it, and a model answers every config up its chain.
- A kind with no choices of its own has no `config.md`.
- A part stands at the highest level that shares it, and moves up once a second kind shares it.

## The Blueprint

- A blueprint stands under `## Blueprint`. A type's top blueprint opens with `- Style:`, a link to `style.md`, then what the type adds to the style ([Asset Layers](asset-layers.md)).
- A top blueprint's lines: `- Scale:` the size of who uses it, an opening sized for the largest that passes through it and for the crowd that passes at once, so no one sticks and no one blocks the next, `- Materials:`, `- Decoration:`, `- Reference set:` or none, and `- Captures:` the set of captures each model's page shows, such as by day with its lights off, at night with its lights on, and from the back.
- A longer set of captures stands in groups under a `### Captures` subsection of the blueprint, in place of the line, a line per group, so no list stands inside a list: `- Car: by day, at night and from the back` and `- Sprite: the reference and the sheet's views`. The set is every group's names together.
- A kind may name its own set of captures, on the line or in groups, in place of its family's.
- `- Traits:` and `- States:` name what every model below the blueprint can do and the states it has ([Asset Traits](asset-traits.md)). A kind adds its own traits and states to its family's, and a model's page never repeats them. A model's variants and animations go with its states.
- A blueprint answers a point of a config on its chain where the answer holds for every model below it, with its reason, `- Doors: none - nothing of the kind opens`, and its models never repeat it. A blueprint answers in its own list, above its first subsection, where its guidelines and artistic choices follow ([Blueprint First](game-design-laws-own-style.md#blueprint-first)).
- `- Budget:` names, for a 3D type, the tier of its models, hero, standard or background, with each tier's triangles, texture size, material count and texel density, which the build checks by code ([3D Model Review: Build Checks](3d-model-review-build-checks.md#the-mesh-audit), [Model Surfaces](model-surfaces.md)).
- A top blueprint links to where its models are shown together ([Shown Together](game-design-laws-own-style.md#shown-together)).
- A type gets its design, its blueprint and its config before its first model is made. Something new that will come more than once, such as a line of parody car brands, is a type of its own: the first question is what every one of it answers. The first few models, picked to differ, prove the blueprint and the config before the rest are made, and a cold look tells the options of a set apart ([A Cold Look Judges The Result](../behavior/a-cold-look-judges-the-result.md), [A Few Before Many](../behavior/a-few-before-many.md)).

## The Config

- A config stands under `## Config`: a line per point, `- Paint`, with a few words after a dash where the name needs them.
- A type's config starts from its starter, generic and fitted to what the type does, and grows with what the game needs ([Asset List Template: Starter Configs](asset-list-template-starter-configs.md)).
- A config's points are grouped in four, under a `###` heading each: Identity for what a model is called and whose it is, Outside, Inside, and Behavior for what it does.
- A point of Behavior is answered with what moves and what sounds, `- Hatch: swings up in a second, with a creak`. None is an answer for what moves or what sounds, with its reason.
- A type's top config holds the point Player Sets under Identity: what of a model the player can change, `- Player Sets: the name on the hull`. A part the player sets is built to take its value while the game runs, never drawn into the 3D model or its picture.
- A trait or a state only some models have is a config point, `- Traits` or `- States`, each model answering its own.
- A Traits or States line, a blueprint's or a model's, may carry a note after a dash, which says whom it holds for, `- Traits: Enterable - for one tenant's`.
- A model's traits are named on its chain, by a blueprint or by its own answer, none included.
- A point is never named after another blueprint line: Family, Style, Scale, Materials, Decoration, Reference set or Captures.

## The Process

- How an asset is made, its numbers, its sheet and its 3D model, is a page in the workspace docs: a general one per family and a specific one per kind, such as `docs/workspace/vehicle-process.md` and `docs/workspace/car-process.md`.
- A process page names one rule for where a model's files and its sheet stand, and how its parts are built.
- The design pages state the thing alone ([Docs State Knowledge](../docs/docs-state-knowledge.md#the-product-alone)).

## Related

- [Asset List Template: Models](asset-list-template-models.md)
- [Asset List Template: Starter Configs](asset-list-template-starter-configs.md)
- [Asset Layers](asset-layers.md)
- [Asset Traits](asset-traits.md)
- [Own Icons](own-icons.md)
- [Game Design Laws: Own Style](game-design-laws-own-style.md)
