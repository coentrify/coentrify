# Layers Are One Named Scale

What stands above what on a screen is one scale of named layers in one file, and every component takes its layer from the scale by name.

## Why

Each component that fills the screen brings a z-index that is right for itself, and the next one covers the menu. Nobody sees it until the menu is opened at that very moment.

## How To Apply

- The scale names each layer by what stands on it, from the bottom up, such as page, header, dialog, menu and notice.
- The scale says which layer is always on top.
- A component that needs a new layer adds the layer to the scale, under the top one.
- A stacking inside one component stays inside: the component makes a stacking context of its own (`isolation: isolate`), so its small numbers never meet the scale.

## The Check

- A hygiene case reads every z-index in the styles and the templates, and fails on a number outside the scale that reaches the scale's lowest layer or higher. The failure names the file, the number and the scale to take it from.
- The case is proven with a component given a number above the top layer.

## Related

- [UI Styleguide: The Sweep](ui-styleguide-the-sweep.md)
- [Never Obscure Information The User Needs](never-obscure-information-the-user-needs.md)
- [SCSS Shared Partial Imports](../web/scss-shared-partial-imports.md)
