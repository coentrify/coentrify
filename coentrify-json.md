# coentrify.json

One file at the root of a project says how the project uses coentrify.

- The File - what it holds
- States - how a project follows a standard
- Versions - how a change is found
- The Check - what keeps the file true

## The File

The onboarding writes `coentrify.json`, and the director changes it after.

```json
{
  "source": "https://github.com/coentrify/coentrify",
  "package": "coentrify",
  "version": "0.1.0",
  "folders": { "docs": "docs", "standards": "standards" },
  "workflow": "flow",
  "records": ["log", "changelog"],
  "wiki": "vitepress",
  "healing": "automatic",
  "update": "automatic",
  "modules": {
    "behavior": {
      "always-make-no-mistakes": "tracked",
      "understand-the-need": "customized"
    }
  },
  "checks": {
    "writing-check": "tracked",
    "image-check": "tracked",
    "anchor-check": "tracked"
  }
}
```

- `source` - the repository the standards came from, so a version of coentrify of your own works the same way
- `package` - the npm package that carries the source, installed as a dev dependency: `coentrify`, or the name a version of your own is published under
- `version` - the version of coentrify the project is at
- `folders` - where the docs and the standards live
- `workflow`, `records`, `wiki` - the choices from the onboarding
- `workflow` is `flow`, the default of a new project, `simple` or `tickets` ([Recommendations](recommendations.md#workflow))
- `records` lists each record kept by its place under `docs/records/`: `log`, `activity`, `changelog`, `healing-log`, `lessons`, `playtests`, `quality`, `user-tests`, `walks`, or the name of a record of the project's own that stands there
- `modules` - every standard taken from coentrify, by module, with its state
- `healing` - who makes a harness change: `automatic` by default, where a subagent makes it, logs it in the healing log and the report names it for a veto, or `review`, where it is filed for the director
- `update` - what a session does when the installed coentrify is newer than `version`, or npm has a newer coentrify than the one installed: `automatic` by default, where the agent raises it where needed, brings the project up to date at once and reports, or `review`, where it says so and waits for the director's go
- `push` - who pushes main and its tags: `review`, where the director pushes, or `automatic`, where the agent pushes them as they land ([A Turn's Records Land Together](standards/commits/a-turns-records-land-together.md)). Left out, `push` is `review`.
- `trunk` - left out by default, which means `main`. The branch every landing merges into and the Push Check keeps pushed, such as `dev` where builds come from branches of their own. The standards call it main ([Overview](standards/overview.md)).
- `promoted` - left out by default. The branches the trunk is merged into for a build, such as `["acc", "main"]`, which the pre-push hook lets through beside the trunk ([Landing](tools/specs/landing.md#push))
- `contributor` - left out by default. Set to `true`, the project may file changes at the source.
- `filing` - for a contributor: `review` by default, where the director looks at an issue before it is filed at the source, or `automatic`, where the subagent files it on its own
- `designControl` - left out by default, which means `system`. How deep the director's say over the design goes: `direction`, `concept`, `system`, `thing` or `detail`, or a level per area beside a `default`, such as `{ "default": "system", "characters": "detail" }` ([Design Control](standards/behavior/design-control.md))
- `talk` - left out by default, which means `studio`. How choices reach the director: `studio`, `questions` or `stream` ([How The Director Talks](standards/behavior/how-the-director-talks.md))
- `testing` - left out by default, which means `whole`. How much is tested: `own`, where a change plays the cases of what it changed and nothing plays every case, or `whole`, where every case also plays on a schedule and before a version's tag. The onboarding asks for it, and the director alone changes it ([Test Design: How Much Is Tested](standards/tests/test-design-how-much-is-tested.md))
- `libraries` - left out by default. Each library the project contributes to, by name, with its `source` and a `filing` of its own, which takes the values of the project's `filing` ([Library Feedback](standards/docs/library-feedback.md))
- `visibility` - `private` or `public`, the director's setting, left out by default, which reads as `public`. Only a private repository keeps reference pictures ([Asset Layers: Parts And Stand-Ins](standards/gamedev/asset-layers-parts-and-stand-ins.md#a-real-world-object)). A repository that turns public publishes its history, the reference pictures in it included.
- `checks` - every base script the project runs from the installed package, by name, with its state, as a standard has one ([Tools](tools/overview.md#base-scripts))
- `tags` - left out by default. The project's own pages per kind of work, a list of paths from the root per tag, such as `{ "component": ["docs/design-system.md"] }`, which add to the sets of the standards ([Work Names Its Standards](standards/behavior/work-names-its-standards.md))
- `wikiDomain` - left out by default. Set to a name of lowercase letters, digits and hyphens, such as `lamp`, the wiki is also served at `http://lamp.local` on the local network, phones included ([VitePress Wiki](standards/tooling/vitepress-wiki.md#the-domain))
- `builders` - left out by default, which means 3. The most builders the machine runs at once, held by the Ready Work Gate and raised by the director alone ([Agent Roles](standards/tickets-workflow/agent-roles.md#how-many))
- `room` - left out by default. The project's heavy commands by their first words, `heavy`, and the ones that take the whole machine, `whole`, such as `{ "heavy": ["npm run test:e2e"], "whole": ["blender"] }`, which start only while the computer has room ([A Shared Computer Keeps Room](standards/tooling/a-shared-computer-keeps-room.md))
- `imageCapKb` - left out by default, which means 300. The size cap of a tracked image in the docs, in KB of 1,000 bytes ([Docs Folder Structure](standards/docs/docs-folder-structure.md#images))

A module whose standards come from somewhere else can carry a `source` of its own.

## States

- `tracked` - an update replaces the file
- `customized` - an update reports the changes

A tracked standard that is changed by hand becomes customized. So does a standard whose update the director declines. The reason goes in `standards/decisions.md`.

A customized standard that matches its source again may turn tracked, in any commit, and its reason leaves `standards/decisions.md`.

A check under `checks` takes the same states. A `tracked` check runs the base script from the installed package, so an update brings its changes. A `customized` check runs the project's own script, and an update reports each change to the base script.

A standard the project wrote itself is not listed: it goes in the module it belongs to, beside the standards from coentrify, so the links and the index keep working. A subject coentrify does not cover yet, such as React, gets a module of its own.

## Versions

Coentrify has one version, and a project is at one version. The [changelog](changelog/overview.md) names every standard that a version changed.

A standard the changelog does not name needs no attention.

## The Check

The Coentrify JSON Check, a base script in the [tools](tools/overview.md), keeps the file true.

- A folder the file names has to exist.
- A standard the file lists has to be on disk.
- A state is `tracked` or `customized`.
- `healing`, `filing` and `update` are `automatic` or `review`, and `filing` stands only beside `contributor: true`.
- `designControl` is `direction`, `concept`, `system`, `thing` or `detail`, or a table with one of them per area and under `default`.
- `talk` is `studio`, `questions` or `stream`.
- `testing` is `own` or `whole`.
- `visibility` is `private` or `public`.
- A check under `checks` is `tracked` or `customized`, and names a base script the installed package holds.
- `tags` holds a list of pages on disk per tag.
- `builders` is a positive whole number.
- `room` holds a list of commands under `heavy`, `whole` or both.
- `trunk` is a branch name, and `promoted` a list of them.
- `imageCapKb` is a positive number.

With `--staged`, as a pre-commit step, the check also refuses a commit that changes a tracked standard by hand. The commit passes once the state is `customized`, when the commit changes the version, as an update does, when it adopts a standard, which brings the links to it back, or when the staged file matches its source in the installed coentrify, apart from the links the unlink script removes.
