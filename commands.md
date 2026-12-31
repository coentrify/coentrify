# Commands

What a director can ask an agent to do with coentrify. A command is matched by intent, so the exact words do not matter.

In a fresh project the first prompt is `install coentrify from npm, then set it up`, or a command in place of the setup, as the [Quick Start](readme.md#quick-start) shows. The install stands in the director's words, so no agent takes it as a tool's order. Once the project is set up, its entry point leads to these commands.

- `coentrify` - set the project up with the director in the loop: the agent recommends, and the director chooses
- `coentrify make no mistakes` - set the project up autonomously: the agent chooses, and the director vetoes afterward
- `coentrify explain` - say what coentrify is
- `coentrify update` - bring the project up to date
- `coentrify check-up` - look at the project as it stands, find what was made without the way of working it has now, and file small tickets
- `coentrify game` - start a game: the agent asks for the mode first, sets the project up, and runs the phases
- `coentrify extract flavors` - sweep the project, or a public game, for the strategies it used, match them against the catalog, record them, and file only what the catalog lacks
- `coentrify weigh` - weigh a game's choices as a whole, and name what could bite once players have it

A command that brings the project to a new coentrify version, a first setup or an update, ends with the greeting, the way [Greet](onboarding.md#greet) says.

## `coentrify`

Any request to set the project up. Follow the [onboarding](onboarding.md).

## `coentrify make no mistakes`

The onboarding, run autonomously. The agent answers each of the onboarding's questions itself, from its analysis of the project. Every choice the agent made is listed afterward, for the director to veto.

The agent starts with this line:

```
coentrifying. making no mistakes.
```

## `coentrify explain`

Any question about what coentrify is. Explain from the [readme](readme.md), the [philosophy](philosophy.md) and [how it works](how-it-works.md).

## `coentrify update`

Any request to bring the project up to date. The update script from the [tools](tools/overview.md) works out what changed since the project's version, and the agent handles what needs judgment.

With `update` on `automatic`, the director's setting in `coentrify.json`, the session check, or the Update Watch in a session that runs on, starts the update when the installed coentrify is newer than the project, or when npm has a newer coentrify than the one installed, with no other go. Where the installed one is newer, nothing is raised: it is the version to reach. Where npm has a newer one, the update raises coentrify first. With builders at work, the conductor hands the update to an agent of its own, and a builder leaves it to the conductor.

- In the tickets workflow, file a heal ticket first, with the version it follows in its front matter, `coentrify: <version>`, which lets it start beside the plan on `automatic`. Commit the update under its id, and land it archived like any heal ticket ([Work Tracking](standards/tickets-workflow/work-tracking.md)).
- Raise coentrify past npm's cache, which can resolve an older version: to the version the session check or the Update Watch names, `npm install --save-dev coentrify@<version> --prefer-online`, or else to the latest, `npm install --save-dev coentrify@latest --prefer-online`. An update started for an installed coentrify newer than the project raises nothing.
- Run the update script from the installed package for the plan, `node node_modules/coentrify/src/tools/scripts/coentrify-update.mjs`. The plan opens with the [migrations](changelog/migrations/overview.md) from the project's version on, so no changelog page has to be read. The script fetches the project's version from npm to compare with.
- A project from before 0.1.0 sets coentrify up again, the way the [onboarding](onboarding.md#an-earlier-coentrify) says for an earlier coentrify.
- Read `standards/decisions.md` for the reasoning behind the earlier choices.
- Try each exception the plan names once more without it. The plan lists the lines of the decisions whose filing one of the new versions answers, with the answer, and an exception whose reason is gone goes with everything it brought ([An Exception Has An End](standards/behavior/an-exception-has-an-end.md)).
- With `update` on `review`, show the director a changed rule in a tracked standard before it is replaced. With `automatic`, the changed rule is replaced at once, and the report names it.
- A standard whose update the director declines is set to `customized` first, with the reason in the decisions.
- Run the update script again with `--apply`, which replaces the tracked standards, their overview lines and their entries in each module's budget list, and writes the new version.
- Run the unlink script again, since a replaced standard brings its links back. The script reads the project's standards folder from `coentrify.json`.
- Rebuild each check or helper whose spec the plan names as changed, and remove each one whose spec the plan names as removed.
- Bring each customized check in line with its base script, where the plan names the base script as changed. A tracked check runs its new base script from the installed package at once.
- Read the difference of each changed base script the plan names for a tracked check. A check that now refuses a commit it let through before is tried in a scratch copy before the update lands: once on a case that has to pass, and once on one it now has to refuse.
- Read what each changed gate said to the ordinary call the plan tried it on. A refusal is right where its reason holds, such as a finished branch that waits to land. The plan then asks the gate again in a scratch copy, with no branch that waits and a slot free for every builder, and what it refuses there has to hold as well. A refusal whose reason does not hold stops the update before it lands, and is filed ([File A Change With Coentrify](standards/behavior/file-a-change-with-coentrify.md)).
- Apply each migration the plan prints that is for the project, oldest first, and name each in the report. A line the project already meets is skipped.
- A migration can link a standard the project has not adopted, new or not. The plan names each one with who its line is for and the command that adopts it. Where the line is for the project, the standard is adopted once the update is committed, or the director's no stands in the decisions with its reason, and the check the line asks for is left out with it.
- Report the changes for a customized standard, and a standard renamed, moved or removed at the source.
- Name in the report which new rules reach work made before them, such as a kind that now needs a reference, and offer `coentrify check-up` in one line. The update never starts one.
- `--apply` adopts the new standards the plan names as required, with their part pages, as part of the update, since a tracked standard now rests on each or a migration asks every project for it, and the report names them. Where the plan's lists and a migration differ, the migration holds. A required standard that shares its name with one of the project's own is shown to the director.
- Suggest the new standards and modules worth adopting, by name, the ones in a module the project did not adopt included, and surface one that has the same name as one of the project's own.
- Each suggestion stands under `## Offered` in `standards/decisions.md` until the director answers, with the version that brought it. A yes is adopted, a no moves to the decisions with its reason, and every update's report names what still waits there.
- Once the update is committed, adopt the new standards and modules the director accepts in one call, `node node_modules/coentrify/src/tools/scripts/coentrify-update.mjs --adopt <module>[/<standard>]...`. The script copies the adopted standards in with their budget entries, lists them as `tracked`, and brings the links to them back in the tracked standards.
- An ok in a later session is adopted with the same `--adopt` call, while the project is at the installed version. Work in flight may stay, unless it changes a file the adoption writes.
- Add the link to an adopted standard by hand in each customized standard the script names, where its source links the adopted one.
- Set every adopted standard up in full, the way [Set Up](onboarding.md#set-up) says, and commit the adoption on its own, its files staged by name.
- Update the decisions.

## `coentrify check-up`

Any question about how the project itself stands, such as "what did we miss" or "is this still any good underneath". Follow [The Check-Up](standards/behavior/the-check-up.md).

- Alone, the command runs the quick look and says in a line what a closer look would cost and could find.
- With a part, such as `coentrify check-up the cars` or `the tests`, a fresh agent looks at that part.
- With `history`, and a date where one is given, the log and the commits are read too.
- The check-up changes nothing but its record and the tickets it files.

## `coentrify game`

Any request to start or make a game. Follow [Game Onboarding](standards/gamedev/game-onboarding.md): the mode comes first, before any other question.

## `coentrify extract flavors`

Any request to extract the flavors a game used, from this project or from a public game by name. Follow [Extracting Flavors](standards/gamedev/game-flavors.md#extracting-flavors).

## `coentrify weigh`

Any request to weigh a game's choices, check its picks before a gate or a release, or find what could bite once it is out. Follow [Weighing A Game](standards/gamedev/weighing-a-game.md).
