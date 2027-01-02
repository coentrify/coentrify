# Coentrify JSON Check

The base script of the check that keeps a project's `coentrify.json` true, and its spec ([coentrify.json](../../coentrify-json.md)). The check runs as a pre-commit step in the project.

## The Base Script

- `tools/scripts/coentrify-json-check.mjs` in the installed package is the check. A project's pre-commit hook runs `node node_modules/coentrify/src/tools/scripts/coentrify-json-check.mjs --staged`, so an update brings every change to the check. Without `--staged`, the check reads the file on disk and holds only its values.
- With `--staged`, the check runs on a commit that stages a file it reads: `coentrify.json`, `.claude/settings.json`, `package.json`, `package-lock.json` or a file under the standards. Any other commit ends the check at once.
- A project that needs a check of its own marks `coentrify-json-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- The check fails when the file does not parse, when a folder it names is missing, and when a standard it lists is not on disk.
- The check fails on a state other than `tracked` or `customized`. A module's `source` key is no standard.
- The check fails on a `healing`, `filing`, `update` or `push` other than `automatic` or `review`, and on `filing` without `contributor: true`.
- The check fails on a `designControl` that is no level, and on a table with an area whose value is no level or with no `default`.
- The check fails on a `talk` other than `studio`, `questions` or `stream`.
- An `agency`, which an earlier version held, fails, and the message gives the lines to write in its place.
- The check fails on a `visibility` other than `private` or `public`.
- The check fails on a check under `checks` whose state is not `tracked` or `customized`, or whose name is no base script in the installed package, on a `builders` that is not a positive whole number, on an `imageCapKb` that is not a positive number, and on a `wikiDomain` that is not lowercase letters, digits and hyphens.
- The check fails on a name under `records` that is neither a record coentrify knows nor one that stands in the docs under `records/`, and names the known ones.
- The check fails on a `tags` that is no table, on a tag that is not lowercase letters, digits and hyphens, and on a tag whose pages are no list or not on disk.
- The check fails on a `room` that is no table, holds a key other than `heavy` and `whole`, or holds anything but a list of commands under one.
- The check fails on a library under `libraries` without a `source`, or with a `filing` other than `automatic` or `review`.
- The check fails when `.claude/settings.json` wraps a hook command in `npm run`, `pnpm run` or `yarn run`, naming the event and pointing to direct `node` or [Run Hooks](run-hooks.md) ([Thin Wrappers In CI And Hooks](../../standards/scripts/thin-wrappers-in-ci-and-hooks.md)).
- As a pre-commit step the check also refuses a commit that changes a tracked standard by hand. The commit passes once the state is `customized`, or when the commit changes the version, as an update does.
- A commit that adopts a standard passes the same way: the staged file lists a standard that the last commit's does not, a module's `source` key aside, since an adoption brings the links to it back in the tracked standards.
- A commit that changes a tracked standard also passes when the staged file matches its source in the installed coentrify, apart from the links the unlink script removes. So a customized standard set back to its source may turn tracked in any commit.

## The Check

- A file that names its folders and lists standards on disk passes.
- A `wikiDomain` of `lamp-2` passes.
- A staged check on a commit of code passes with a value the file does not take, a plain run of the same file fails, and a staged check on a commit of `package.json` fails.
- A missing folder, a missing standard, a state of `draft`, a `healing` of `sometimes`, an `update` of `daily`, a `push` of `always`, a `designControl` of `wild` or without a `default`, a `talk` of `loud`, an `agency` of `guided`, a `visibility` of `internal`, a check of `on`, a `builders` of `0` or `2.5`, an `imageCapKb` of `-1` or a `wikiDomain` of `My Wiki` fails.
- A check under `checks` named `spell-check`, which the installed package does not hold, fails.
- `records` with `quality`, `lessons` and a record of the project's own that stands on disk passes, and with `helaing-log` fails.
- `tags` with pages on disk passes, and fails with a missing page, no list, or a tag of `My Tag`.
- `room` with a list under `heavy` and `whole` passes, and fails as a list, empty, with a `heavy` that is no list or holds an empty command, or with a key of `large`.
- `filing` without `contributor: true` fails.
- A library with a `source` and a `filing` passes, and one without a `source` fails.
- A commit that edits a tracked standard by hand refuses, and passes once its state is `customized`.
- A module with a `source` of its own passes.
- A commit that edits tracked standards and changes the version passes.
- A commit that adopts a standard and edits tracked standards passes.
- A commit that changes `coentrify.json` without adopting a standard, and edits a tracked standard, refuses.
- A commit that turns a customized standard tracked passes when its file matches the installed source apart from the removed links, and refuses while a line of the project's own stays in the file.
- A `.claude/settings.json` whose hook calls `npm run --silent hooks:commit-gate` fails, and one that calls `node node_modules/coentrify/src/tools/scripts/run-hooks.mjs commit-gate.mjs` passes.
