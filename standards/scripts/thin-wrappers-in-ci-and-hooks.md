# Thin Wrappers In CI And Hooks

Git hooks and CI workflow steps are thin dispatchers: each is a one-line `npm run <name>` call and nothing else. Agent harness hooks call Node directly or batch through one Node process instead of `npm run`.

## Why

Git hooks and CI run once per commit or build, so naming every sequence in `package.json` keeps human and automated runs identical. Agent harness hooks fire on every tool call and turn end, where `npm run` adds hundreds of milliseconds of CLI startup per hook and extra indirection in `package.json`.

## How To Apply

- Git hooks call `hooks:<name>` and CI calls `ci:<name>`, a dedicated script per context ([npm Script Naming](npm-script-naming.md)).
- Git hook (husky example): `.husky/<name>` holds a single `npm run hooks:<name>` line and nothing else. `hooks:<name>` in `package.json` calls a task (e.g. `"hooks:pre-commit": "npm run lint"`).
- CI step example:

  ```yaml
  - run: npm run ci:lint
  ```

  `ci:<name>` calls a task as well (e.g. `"ci:lint": "npm run lint:affected"`, where `"lint:affected": "nx affected --target=lint --base=origin/main"`).
- A CI run on main itself takes the last commit that passed as its base, or lints everything, since `origin/main` is then the commit under test and nothing counts as affected.
- Editing an existing git hook or CI step: move any inline commands into a matching npm script first, even for a one-line command.
- Agent harness hooks (such as `.claude/settings.json`) call `node <script>` directly, or batch hooks for one event through [Run Hooks](../../tools/specs/run-hooks.md) (`node node_modules/coentrify/src/tools/scripts/run-hooks.mjs <hook1> <hook2> ...`), never `npm run`. A project script shared with CI stays one file that both `package.json` and the harness hook call. The Coentrify JSON Check refuses `npm run` wrappers in `.claude/settings.json`.

## Related

- [npm Script Naming](npm-script-naming.md)
