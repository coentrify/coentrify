# App-Shield

Every file in a front-end web app's workspace belongs to exactly one of five layers, and dependencies between them flow one direction only. Keeping each piece in its proper layer shields the app against creep.

## Why

Every layer stands on its own, with its own responsibility and its own qualities, so the whole works in harmony.

## The Five Layers

### ui

Pure, standalone UI components and their styles, holding all visual presentation, markup and styling alike ([UI Component Design](../ui/ui-component-design.md)). Every ui component is covered in the [UI Styleguide](../ui/ui-styleguide.md). Favor many small components over fewer bespoke ones.

### app

Feature and domain libs that wire ui components together, hold pages and routes, and orchestrate user-facing behavior (state, app logic). The app layer owns no presentation, with no exceptions and no "acceptable composition residue": its templates only arrange ui components, and it holds no SCSS, no hand-authored presentational markup, no bare `:host {}` rule (even `display:`), no inline `style="..."` attribute and no `[style.x]`/`[ngStyle]` binding. Any of these means a missing or under-built ui component: build it, cover it in the styleguide, then compose it. The rule is MVC kept strict: app components are wiring, ui components are the view.

### data

Data-access layer (API services, mappers, DTOs). Talks to backends. No UI imports.

### core

Shared cross-cutting infrastructure that the app layer consumes: services, guards, interceptors, stores. No business logic. Stores and services are content-agnostic / generic. Eagerly loaded.

### config

Environment shape, types, and configuration tokens. Pure types/interfaces and DI tokens.

## Dependency Direction

- app depends on ui, core, data, config.
- data depends on core and config.
- core depends on config.
- ui is standalone - depends only on design-system packages, nothing else in the workspace.
- The styles split between ui and the app: the shared token layer and partials sit with ui, and an app's own theme, such as its palette and global styles, sits in its shell. An app's feature libs hold no SCSS.
- Never reach upwards (e.g. core importing from app).

## How To Apply

Before creating a new file, ask "which layer does this belong to?":

- A `Type`/`Interface`/`InjectionToken` describing config or env shape -> config.
- A guard/interceptor/cross-cutting service -> core.
- A backend client / mapper / DTO -> data.
- A page/component tied to a feature -> that feature's app lib.
- A reusable, presentation-only component -> ui.
- Stylesheet rules or hand-authored presentational markup -> a ui component, covered in the styleguide.

If a new shared concept appears that doesn't fit, surface it before scattering it. Do not bypass the boundary by static-importing across lazy-loaded edges.

Misplacing a file (e.g. putting a guard in a lazy-loaded route lib) creates circular deps, breaks lazy-loading boundaries, and forces static imports across edges that should stay decoupled. In Nx workspaces the layering is enforced mechanically, and without Nx the same discipline applies by convention.

## Related

- [Systems Stand Apart From What Shows Them](systems-stand-apart-from-what-shows-them.md)
- [Code Principles](../code/code-principles.md)
