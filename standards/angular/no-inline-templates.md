# No Inline Templates

Components reference their template via `templateUrl: 'name.html'` in a sibling `.html` file. Anything with attributes, multiple elements, or control flow goes in the sibling `.html` file.

Inline `template:` is only for the app-root single-element wrapper (e.g. `<router-outlet />`). "Small enough to inline" creep quietly buries non-trivial template logic inside an inline template string.

## Why

MVC best practice: the view lives in its own file, with the formatter, the lint and the editor's support.

## Related

- [One Component Per Folder, Flat](one-component-per-folder-flat.md)
- [No `$any` In Templates](no-any-in-templates.md)
