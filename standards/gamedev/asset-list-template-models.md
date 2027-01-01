# Asset List Template: Models

A model is an asset of a kind, with a page of its own in its level's `models/`. The design a model answers is in [Asset List Template](asset-list-template.md).

## The Page

- A model's page stands in its level's `models/`, named as the game names it.
- A model's page and a part's page each read as a page about one thing ([Docs Are Hierarchical, Explicit And Short](../docs/docs-are-hierarchical-explicit-and-short.md#a-page)).
- A model's page opens with its title and a summary of a line or two, which says its role in play.
- A model's config answers follow under `## Config`, then a section per subject, its look under `## <Model> Aesthetics`: what sets it apart within its kind, its silhouette first ([A Model Is Known By Its Outline](a-model-is-known-by-its-outline.md)).
- A model the world holds in copies names under its Config what varies from copy to copy, its wear and tear above all, and its blueprint's set of captures holds several copies side by side, no two alike ([Dequantization](game-design-laws-own-style.md#dequantization)).
- A model's page shows the captures its set names, and no more. A ticket's proof stays in the ticket's Done part.
- A model's captures keep one name each, and are retaken in the same work as every change to the model. A retaken capture that moves is embedded in its ticket's Done part as well, so the landing brings the new take ([Captures And Reels](captures-and-reels.md#clips)).
- A capture that moves shows a model's main features in about 20 seconds.
- The docs hold no asset: a page holds the spec and the captures, and the files stay with the build.
- `check-assets.mjs` checks every blueprint and config, and every model against its chain, its traits and its set of captures ([Asset Layers](asset-layers.md#how-to-apply)).

## A Model's Config

A model's `## Config` holds a `###` heading per group of its config, and an answer a line each, in a few words. An answer with more to say links the section that says it.

- A line per point of every config up a model's chain that no blueprint on the chain answers, `- Brand: Rook Motors`.
- A point left out on purpose reads as none with its reason in a few words, `- Interior: none - seen only from outside`, so it is never taken for a gap.
- A point still undecided reads as open, and a model with a sheet leaves no point open.
- A `Brand` or `Maker` answer links its brand's entry, beside the page or from the root of the docs, and the model takes its emblem from there ([Content Template](content-template.md#the-kinds)).

## Related

- [Asset List Template](asset-list-template.md)
- [Asset Layers](asset-layers.md)
- [Asset Traits](asset-traits.md)
