# Tools

What coentrify provides beside the standards: the scripts behind its own commands and standards, the base scripts of the checks a project runs, and a spec for every check or helper a project builds for itself.

## Scripts

The scripts run with Node from the installed package, in `node_modules/coentrify/src/tools/scripts`, never copied into a project, so they follow every change to coentrify's own format.

- `scripts/check-assets.mjs` - checks a game's asset layers: the style, the blueprint and config of every type and kind, a family nesting its kinds, and every model's page: the states its traits need, its sheet, and its answer to every point of the configs up its chain ([Asset Layers](../standards/gamedev/asset-layers.md))
- `scripts/coentrify-update.mjs` - works out an update from the installed package and the project's version on npm: replaces the tracked standards that changed with their overview lines and budget entries, adopts the new standards a tracked one now rests on, prints the [migrations](../changelog/migrations/overview.md) between the two versions, names each exception in the decisions whose filing a new version answers, reports the rest for the agent, the changed specs and the changed base scripts of customized checks included, and adopts the standards and modules the director accepts, with the links to them ([Commands](../commands.md#coentrify-update))
- `scripts/issue-link.mjs` - prints a prefilled link to a new issue at the source from a filing's draft, or from a ticket's Issue For Coentrify section, for the director to file in one click ([File A Change With Coentrify](../standards/behavior/file-a-change-with-coentrify.md))
- `scripts/roll-flavors.mjs` - rolls a flavor for a layer of a game, among the ones that fit its picks, checks the picks against their conflicts and needs, and a linked flavor against its own section, and gathers every pick with what it weighs for a weigh ([Game Flavors](../standards/gamedev/game-flavors.md), [Weighing A Game](../standards/gamedev/weighing-a-game.md))
- `scripts/unlink-missing-standards.mjs` - removes every link to a standard the project did not adopt, and keeps the words, but drops its line from an overview, after the setup and after every update, and lists each removed link to a section, for the agent to offer its standard

## Base Scripts

The checks, the append scripts and the Claude Code hooks of the default tracking, run with Node from the installed package like the scripts. A project's hooks or its agent call each one, and `checks` in `coentrify.json` marks each `tracked`, or `customized` where the project runs its own ([coentrify.json](../coentrify-json.md)). A check's page holds its spec and its cases.

- [Writing Check](specs/writing-check.md) - holds the shape of what a commit adds to the docs: a link's text or a caption that opens with a pronoun or a pointing word, a sentence or an item that opens with a personal pronoun, a list whose items repeat one label, and on a knowledge page a word of the work, a phase, an idea not decided, a word that leans on an earlier state, a file path or a command, and warns about a total of the page's own rows
- [Image Check](specs/image-check.md) - refuses an image under the docs past the size cap, on what a commit adds or changes, and a reference picture in a repository that is not private
- [Cause Check](specs/cause-check.md) - refuses a cause in an open bug with no word on how the cause is known, checked or argued
- [Cleared Ideas Check](specs/cleared-ideas-check.md) - refuses an idea that leaves the dump with no row on where it stands now, and a row whose page does not hold the quoted words
- [Mended Bugs Check](specs/mended-bugs-check.md) - refuses a branch that removes a line naming a mended bug and says nothing of what became of it
- [Names Check](specs/names-check.md) - links every name a content entry holds to its entry, at its first mention in each section of a knowledge page, with a `--fix` that writes the links
- [Wiki Page Check](specs/wiki-page-check.md) - compiles each page a commit stages the way the wiki build does, and refuses a page the build would fail on
- [Anchor Check](specs/anchor-check.md) - refuses a link to a page the commit leaves missing, a link whose anchor names no heading on its page, and a ticket's `go` or `feedback` that names no log entry
- [Attribution Check](specs/attribution-check.md) - refuses a commit message with a line that opens with attribution
- [Log Alone Check](specs/log-alone-check.md) - refuses a commit that holds the request log alone
- [Kind Check](specs/kind-check.md) - refuses the go of a ticket whose kind of thing has no accepted example, unless a ticket for the system of that kind comes first, and of one on a screen no page describes
- [Part Tree Check](specs/part-tree-check.md) - refuses a part tree with a branch that stops before its base, and says at which bases the work starts
- [Plan Check](specs/plan-check.md) - refuses an entry point that does not load the plan, and a plan too long to load or with a stop that names no word of the director's, names each stage of the user's journey no part serves, and lists what the pages still mark as not built and the plan leaves out
- [Ticket Id Check](specs/ticket-id-check.md) - refuses a commit of code or tests without a ticket's or a story's id as its scope, or with one no page holds, in the tickets workflow
- [Work Tags](specs/work-tags.md) - turns a ticket's tags into the few standards its work must follow, names them when an agent reads the ticket, and refuses an unknown tag in a commit
- [Coentrify JSON Check](specs/coentrify-json-check.md) - keeps `coentrify.json` true, and refuses a hand edit of a tracked standard
- [Log Append](specs/log-append.md) - adds a message's time heading to the request log, on the page of its DEV day, which turns at 04:00
- [Logged Message Check](specs/logged-message-check.md) - refuses the end of a turn once while the director's latest message has no request log entry, or an entry that does not say what the message taught
- [Thought Walk](specs/thought-walk.md) - runs a player who knows nothing through a game's design in baby steps, its memory in code and each step a fresh brief to a small model of the project's choice
- [World Graph](specs/world-graph.md) - compiles one part of a game's design, a module or a feature, into a graph a thought walk queries, dropping each node the design does not hold
- [Walk Tally](specs/walk-tally.md) - prints the findings of a thought walk's trace: the tension, the questions left open, forgotten or stalled, the concerns, the surprises, the parts left undefined and the repeated acts
- [Walk Replay](specs/walk-replay.md) - runs a thought walk's trace again on a world graph in code, a regression test of the part it walked
- [Changelog Append](specs/changelog-append.md) - one line in a version's changelog, in a fixed shape
- [Healing Append](specs/healing-append.md) - one entry in the healing log, in a fixed shape
- [Commit Gate](specs/commit-gate.md) - refuses a commit, a tag or a push that does not hang on its check, a commit that follows a `git add` in the same command, a `git stash`, autostash included, a commit that skips its hooks or stands in a script, a switch in another agent's folder, and an issue at the source created behind a search nobody has read
- [Hook Scripts Check](specs/hook-scripts-check.md) - names the scripts a git hook calls that the branch lacks, and the rebase that brings them, where worktrees share one set of hooks
- [Run Hooks](specs/run-hooks.md) - runs several Claude Code hooks for one event inside one Node process, reading standard input once and stopping on the first refusal
- [Wait Gate](specs/wait-gate.md) - refuses a wait that never ends: a loop that polls a process by pattern, with `pgrep -f` or `ps | grep`, or waits on a file with no cap
- [Room](specs/room.md) - starts a heavy command only while the computer has room for it, ends it with its caller, lists what plays, and refuses a heavy command started another way
- [Clean Run](specs/clean-run.md) - runs a suite in a temporary folder of its own, removes the folder as the run ends, names what was left in it, and removes what a killed run left
- [Lesson](specs/lesson.md) - writes what a piece of work taught in one form, and records the verdict of somebody who did not write it
- [Lesson Check](specs/lesson-check.md) - asks once at the end of a turn that landed work what went wrong that no step caught, and names the lessons that wait to be judged or filed
- [Chat Options Check](specs/chat-options-check.md) - refuses the end of a turn whose reply lays out a ticket's options, which stand in the ticket
- [Greet Check](specs/greet-check.md) - holds the greeting to one closing reply per new coentrify version, in the main checkout, and refuses a greeting that is not the banner as it is
- [Update Watch](specs/update-watch.md) - refuses the end of a turn once per newer coentrify, asked of npm past its cache at most once an hour, and starts the update on `update: automatic`
- [Push Check](specs/push-check.md) - refuses the end of a turn once while the trunk is ahead of its upstream, with `push` on `automatic`
- [Wiki Start](specs/wiki-start.md) - starts a keeper at the start of a session that keeps the wiki up between session starts, and serves it at the project's `.local` name where `wikiDomain` asks for it
- [Suite Watch](specs/suite-watch.md) - a vitest reporter that ends a suite in which nothing moves for its idle time, or whose cases print past a limit, with exit code 1, naming the cases
- [Wiki Address Gate](specs/wiki-address-gate.md) - refuses a browser tool's call that would open the wiki by its `.local` name, and names its localhost address
- [Wiki Link Check](specs/wiki-link-check.md) - refuses the end of a turn whose reply links the wiki by its localhost address where `wikiDomain` is set, and names its `.local` address
- [Conductor Gate](specs/conductor-gate.md) - refuses an edit of the product from the main session, whose hands stay on the log, the lists and the landings
- [Ready Work Gate](specs/ready-work-gate.md) - refuses the start of a builder while a finished branch waits to land, on no ticket with a go, on one that is not small, past the number the project runs at once, under a name that is not the lowest free one, ahead of what waits longer or outside the plan, reads a message that gives a builder work the same way, and lists what waits
- [Brief Check](specs/brief-check.md) - refuses the start of an agent in a worktree whose brief gives it no scratch folder of its own, or leaves the worktree to the agent, and a builder's brief that ties its work to a coming release
- [Flow](specs/flow.md) - works out which tickets are ready on the flow, who is at work, and the one thing that waits for the director
- [Next Work](specs/next-work.md) - prints the work that waits for a builder in the order it is built, by the plan and by facts in the tickets
- [Agent Watch](specs/agent-watch.md) - watches the agents at work from outside, and wakes the conductor once one stands still with no run that plays or waits
- [Trunk Guard](specs/trunk-guard.md) - keeps the main checkout on the trunk through git's own hooks, whatever script switches it
- [Agent Field Reminder](specs/agent-field-reminder.md) - reminds the conductor, right after a launch whose brief names a ticket, to write the started agent into each ticket's `agent` field
- [Reload Core Rules](specs/reload-core-rules.md) - prints the plan and the Core Rules after a compaction, whole and under a hook's cap, and names the rest by path
- [Refuse Wrap-Up Questions](specs/refuse-wrap-up-questions.md) - refuses answer buttons at the end of a turn
- [Memory Gate](specs/memory-gate.md) - refuses a write into the harness's own memory folder, and points the knowledge to the repository
- [Steam Upload Guard](specs/steam-upload-guard.md) - checks `steam.json` before a game's upload to Steam, refuses an unset or repeated ID and a work branch, maps a branch or a version's tag to its Steam branch, and prints what the upload sends
- [Steam Store Pack Check](specs/steam-store-pack-check.md) - holds a game's Steam store pack to the sizes table of Steam Store Assets

## Specs

A project's agent builds the tools the specs describe in the project's own stack, since each project runs a different app, shell and toolchain. A spec says where the tool runs, what it does, and the cases an implementation has to pass.

- [Landing](specs/landing.md) - a guarded merge of a story, the checks a change reaches with a pass carried across a rebase, a gated docs commit, and a tag gate that makes the build once and checks it, for several agents at once, and a pre-push hook that keeps builders' branches local where they share one repository
- [Pipeline Signal Check](specs/pipeline-signal-check.md) - refuses a signal read inside an observable's pipeline in an Angular app, followed through every call into the project's own code
- [Frame Time Check](specs/frame-time-check.md) - runs a game's benchmark scene and holds its slowest frames to the frame budget, per system, in a landing's main checks from Alpha on
- [Planes Audit](specs/planes-audit.md) - stops every model build on two faces in one plane, and names the two parts and the plane
- [Steady Cases Check](specs/steady-cases-check.md) - refuses a fixed wait, a random number a case leaves free and a browser case's read of the runner's clock
- [Suite Budget](specs/suite-budget.md) - fails a browser run that brings the cases' time past the budget the testing doc names, names the fix, and leaves the time open where other work ran beside it
- [Quiet Runner](specs/quiet-runner.md) - runs a project's engine for an agent headless or with no window, muted, with captures and suites side by side as far as the machine holds them, so the director's screen and keyboard stay theirs, with a hook that refuses an engine run outside it
