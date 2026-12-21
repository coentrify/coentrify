# Overview

The Angular standards: rules for Angular.

- [Angular Craft Terms](angular-craft-terms.md) - the established terms of the crafts the Angular standards cover, such as components and templates, dependency injection, routing
- [canMatch + Wildcard For Route Access](canmatch-wildcard-for-route-access.md) - canMatch guards and a `**` wildcard per subtree: the sign-in page keeps the address, and a wrong address shows not found
- [Interface, Not Abstract Class, For Mock Swap](interface-not-abstract-class-for-mock-swap.md) - real and mock services share an interface, swapped via useClass
- [No `$any` In Templates](no-any-in-templates.md) - no casts or logic in templates
- [No Inline Templates](no-inline-templates.md) - templates in sibling .html files
- [No Signal Read In A Pipeline](no-signal-read-in-a-pipeline.md) - a function an observable's pipeline runs reads no signal, since a pipeline run inside an effect makes the read its dependency
- [One Component Per Folder, Flat](one-component-per-folder-flat.md) - one component per folder, siblings flat
- [One Projected Node Per Control-Flow Block](one-projected-node-per-control-flow-block.md) - the build fails on NG8011, and a visibility check does not prove projection
- [Prefer Content Projection Over Props (Angular)](prefer-content-projection-over-props-angular.md) - ng-content slots over data props
- [Projected Content Is Never Styled By The Host](projected-content-is-never-styled-by-the-host.md) - projected content is styled from its own component, never through ::ng-deep
- [Static Attribute, Not Literal Binding](static-attribute-not-literal-binding.md) - constant strings are plain attributes, not bindings
- [Track Timed Items By An Id](track-timed-items-by-an-id.md) - timed list items track by an id the item carries
- [UI Copy In Template](ui-copy-in-template.md) - UI copy lives in the template's matching branch
- [Use Modern Angular Template APIs](use-modern-angular-template-apis.md) - built-in control flow and the signal APIs over their legacy forms, and one legacy usage starts a sweep
