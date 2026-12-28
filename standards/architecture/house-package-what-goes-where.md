# House Package: What Goes Where

The folders of a house package, and the question that places a thing in the house or in a project. What the package is for is in [House Package](house-package.md).

## Why

One structure lets an agent find the taste or the logo of any house without searching.

## The Folders

```
house.md          the way in: who the house is, a line per part
taste/<kind>.md   what the director likes and turns down, per kind, with reasons
skills.md         what agents do well and badly, per kind, and how each kind is made
brand/            the names, the logo in each form, the colors and lettering of the house, and their rules of use
voice.md          how the house speaks: its tone, its words, the words it never uses
rules/<topic>.md  the rules every project keeps, each with its reason and its check
defaults.md       the answers the house gives every time: the stack, the workflow, the design control
assets/           shared files, such as a splash screen or a sound, each with its source
scripts/          the script that brings files into a project and checks them
changelog.md      a line per change, under its version
```

- Only the folders that hold something exist.
- A page follows the shape of the docs, a page per thing ([Docs Are Hierarchical, Explicit And Short](../docs/docs-are-hierarchical-explicit-and-short.md)).
- A file is stored in the form it was made in, such as an SVG, beside each form a project uses.

## The House Or The Project

- The question: would the next project want it without being asked?
- The house's own logo, its name and its splash screen are the house's. A product's logo is the product's.
- A rule that holds for every product, such as how prices are rounded, is the house's. A rule of one product is a law or a feature of that product.
- A way of working that would help a stranger as much is coentrify's.

## The Taste

- Taste grows in each project, and the project's taste page stays the one that decides there ([Asset Layers](../gamedev/asset-layers.md#the-taste)).
- A point moves up once the director gave it in two projects, such as a dislike of stock icons. A point that belongs to one look, such as muted dusk colors, stays with that look.
- A new project starts from the house's taste as a first guess: the taste feeds the concepts and never replaces the round ([Concepts Come Before The Design](../behavior/concepts-come-before-the-design.md)).
- Where a pick goes against the house's taste, the pick wins in that project, and the point is looked at again.
- A person's profile and a studio's are two packages where the person works for more than one house.

## Defaults

- An onboarding takes the answers in `defaults.md` as given, names them in its report, and asks only what they leave open.

## Related

- [House Package](house-package.md)
- [Docs Folder Structure](../docs/docs-folder-structure.md)
- [Workspace Template](../docs/workspace-template.md)
