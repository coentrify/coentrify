# Overview

The Architecture standards: patterns that cut across a codebase.

- [A Rework For Structure Names Its Number](a-rework-for-structure-names-its-number.md) - a rework for a better structure counts what it improves, such as the largest circle of files that need each other, before the first step and at every one
- [Adopt, Configure, Override](adopt-configure-override.md) - anything made for reuse comes in three layers: defaults that just work with no choices, configs to choose a flavor, overrides to customize. The default does everything relevant by itself and asks only what is the person's to decide
- [App-Shield](app-shield.md) - five layers ui/app/data/core/config, one-way deps, all presentation in dumb ui components
- [Architecture Craft Terms](architecture-craft-terms.md) - the established terms of the crafts the Architecture standards cover, such as defaults and configuration, feature gating, folder structure
- [Converge Only Once Proven](converge-only-once-proven.md) - apps may diverge. Fold into shared code only once proven
- [Folder Concerns](folder-concerns.md) - sibling folders are all domain or all technical, flat over nested
- [House Package](house-package.md) - what several projects share, such as a logo, a taste or a business rule, in one versioned package each of them installs
- [House Package: What Goes Where](house-package-what-goes-where.md) - the folders of a house package, and the question that places a thing in the house or the project
- [Per-Application Split Over Shared Branching](per-application-split-over-shared-branching.md) - split per application instead of branching on app flags, whitelist gates
- [Separation Before Layer Standards](separation-before-layer-standards.md) - clean up layer placement before per-layer standards
- [Systems Stand Apart From What Shows Them](systems-stand-apart-from-what-shows-them.md) - in a product with an engine or a heavy screen, each system's rules in a module that knows no scene, no screen and no other system
- [Unique Where It Counts](unique-where-it-counts.md) - unique in what makes the project that project, best practice for the rest
