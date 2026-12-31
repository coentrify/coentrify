# Recommendations

Recommendations and considerations for adopting coentrify.

- Standards - which modules a project adopts
- Workflow - how the work is tracked
- Records - which dated trails the project keeps
- Wiki - whether the docs are served as a wiki
- Testing - how much of the checks plays, and when
- Healing - who strengthens the harness after a mistake
- Folders - where the docs and the standards go
- Models And Effort - which model does which work
- Studio - a page to judge the work on, an option

## Standards

### Always

- Behavior - how an agent works and what an agent checks, with the Core Rules in it
- Docs - documentation rules and templates
- Security - hard boundaries: no personal data in a request, no secret within an agent's reach, and no keychain

Normal Dashes and Prose Style are taste. Coentrify recommends both, because docs that sound like AI annoy a human reader fast, and a project can leave them out.

Use US English Everywhere is a choice. One variant everywhere is what counts, and a project that writes UK English overrides the standard with its own.

### When The Stack Fits

A stack module follows the stack the project chose, and never leads the choice.

- Code - any codebase
- Git - a project with a repository on a host such as GitHub, for the shape of its branches and what changes once it goes live
- Architecture - a codebase with more than one application or layer
- Tests - a project that has tests, or needs them
- TypeScript - a TypeScript codebase
- Angular - an Angular application
- Web - a project that runs in a browser, for the rules about HTML and CSS
- UI - a project with a user interface
- E2E - a project with a browser interface
- Electron - an Electron application
- Godot - a game on Godot 4
- Browser Games - a game that runs in a browser, whatever draws it
- Three.js - a project that draws with three.js, a game or not
- Steam - a game that ships on Steam
- Tooling - a project with a dev server, a wiki, browser tests or a pipeline
- Scripts - a project that runs on npm scripts
- AI - a project that builds with models

### Picked By The Director

- Gamedev - a game, where the director picks the game design laws that apply. Gamedev brings the flow, and playtests once others play
- Psychology - a game whose laws should carry the findings about people they rest on, with their sources. Without Psychology, every law keeps its finding named in its own words
- Reporting - a project whose director wants reports and reels
- Commits - how work is committed and gated. The module is strongly opinionated, so the director decides which of its standards to adopt. [Gate Commits On Exit Codes](standards/commits/gate-commits-on-exit-codes.md) is advised at least: every project's agent commits, and it keeps a red check from landing

## Workflow

- Flow - the default: an ask with its parts under it, whatever is ready gets built, and one place that waits for the director ([The Flow](standards/flow/the-flow.md))
- Simple - a few flat lists, for a proof of concept, a tool or a project with one agent at a time
- Tickets - epics, stories and lists, with a go and a verdict per story. For a project that runs on them already, or a product where somebody has to accept each story before it lands with users

A project on Tickets changes to Flow at a calm moment, such as after a release ([Moving To The Flow](standards/flow/moving-to-the-flow.md)). An update never changes the workflow by itself.

Tracking the work is part of coentrify, and a workflow is strongly recommended.

- Where the work lives outside the repository, such as in Jira, the Simple workflow is recommended, with its lists left out of version control.
- Where the project already has a different or better system, adopt that system.
- Hook the entry points for debt, bugs and inbox items into the system that is used, so every finding has a place to go.

## Records

A record is a dated trail, written as things happen. An agent starts every session without the last one, so records are how a project remembers.

- [Request log](standards/records/request-log.md) - everything the director asks, a page per day, so nothing that was asked gets lost
- [Activity log](standards/records/activity-log.md) - the work that was done, a page per day that opens like a standup, so the director catches up at a glance
- [Changelog](standards/records/changelog-per-version.md) - a page per version, so everyone sees what landed
- [Healing log](standards/records/healing-log.md) - every change automatic healing made, so the director can rule on each one later
- [Playtests](standards/records/playtest-files.md) - a page per playtest of a game, so feedback turns into work
- [User tests](standards/records/user-test-files.md) - the same as playtests for a product, a page per session with real users

Which records to keep depends on the project, record by record.

- The request log - for a project with one director. Where other people read the project, the director weighs the request log first, since it holds every word the director said.
- The activity log - for a team that holds standups, and for a game whose director wants a daily trail
- The changelog - for every project that ships versions
- The healing log - for every project whose healing is automatic
- Playtests - for a game, once other people play it
- User tests - for a product, once real users try it

Records also keep their value. A newer or better model can go back through the records, find patterns and hidden gems, and improve the system. That use is optional.

## Wiki

- A wiki - recommended for every project that keeps docs, built with VitePress or a similar tool
- No wiki - for a project too small to need one

## Testing

`testing` in `coentrify.json` says how much plays beside the cases a change reaches ([Test Design: How Much Is Tested](standards/tests/test-design-how-much-is-tested.md)). The question names the minutes each takes in the project, counted where its checks stand and guessed where they do not.

- Own - recommended: each thing is tested by itself, the build is made once at a release, and one or two checks play on that build
- Whole - every case also plays on a schedule and before a version's tag, for a product where a fault costs its users money, data or safety, or one that many hands change at once

A project that says nothing is on `whole`, so an update never takes a run away by itself.

## Healing

A caught mistake strengthens the harness: a rule gets sharper, or a check is added. `healing` in `coentrify.json` says who makes that change.

- Automatic - recommended: a subagent makes the change outside the task at hand, logs it in the healing log, and the report names it for a veto
- Review - the change is filed in the project's workflow, and waits for the director

### Filing

A contributor also files a change that holds beyond the project with coentrify ([File A Change With Coentrify](standards/behavior/file-a-change-with-coentrify.md)). `filing` says who files the change.

- Review - recommended: the director looks at the issue before it is filed, since the source is public
- Automatic - the subagent files the change on its own

## Updates

The session check notices when the installed coentrify is newer than the project's version. `update` in `coentrify.json` says what happens then.

- Automatic - recommended: the agent brings the project up to date at once, replaces the tracked standards and reports the rest, such as a customized standard that changed
- Review - the check says an update is in, and the update waits for the director

## Folders

- `docs` - the docs
- `standards` - the standards

## Models And Effort

Which agent gets what is in [The Model Fits The Ticket](standards/tickets-workflow/the-model-fits-the-ticket.md). In Claude Code, with the models of December 2026:

- The conductor, the designer and the tester of a first thing - Opus on high
- A build with choices left in it - Opus on medium
- A ticket that follows an accepted example, with a check behind it - Sonnet on low, and on medium where it has to look things up
- Both are set per launch, with `model` and `effort` on the Agent tool, or in the front matter of an agent's own file under `.claude/agents/`. The effort per launch needs Claude Code 2.1.292 or later.
- The conductor's session starts on medium, the default of these models, so `/effort high` is set once.
- `CLAUDE_CODE_EFFORT_LEVEL` in the environment goes over every one of these settings, so it stays unset ([Subagents](https://code.claude.com/docs/en/sub-agents), [Model Configuration](https://code.claude.com/docs/en/model-config)).

The split is a start and no measured best. In the [probes](proof.md) Sonnet passed on what it knows and failed where it had to look, so it gets the example, the paths and the check in its brief.

## Studio

[Coentrify Studio](https://github.com/coentrify/studio) is a page where the director judges what the agents made ([The Proof Ladder](standards/reporting/the-proof-ladder.md#studio)). Studio is an option and no recommendation yet, since it is new. An onboarding mentions Studio at most, and never sets it up without the director's word.
