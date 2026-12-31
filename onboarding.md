# Onboarding

How an agent sets coentrify up in a project. Every step follows one pattern: a default, a choice, an override.

- Greet - show that the prompt worked
- Analyze - read the project and what is already there
- Recommend - the defaults for this project
- Choose - the director accepts, picks or overrides
- Set Up - put the chosen parts in the project
- Report - the choices, open to a veto

## Greet

The greeting shows once per new coentrify version, at the top of the first closing reply in the main checkout once the project reaches it, by a first setup or an update. The banner is a visual signal that coentrify did something. Show the banner as it is.

```
coentrify
Humans direct. Systems check. Agents work.
```

The closing reply of a project's first setup shows the full banner in its place.

```
 ████   ███   █████  █   █  █████  ████   ███  █████  █   █
█      █   █  █      ██  █    █    █   █   █   █       █ █
█      █   █  ████   █ █ █    █    ████    █   ████     █
█      █   █  █      █  ██    █    █  █    █   █        █
 ████   ███   █████  █   █    █    █   █  ███  █        █
Humans direct. Systems check. Agents work.
```

An update, whether the director, the session check or the Update Watch starts it, shows the banner at its close, since the project reached a new version.

## Analyze

Read the project before asking anything.

- The stack, such as Angular or Godot, shows which modules are relevant.
- The docs, the tests and how the work is tracked show where the project stands.
- The instructions that already exist: project memories, user memories and rule files.
- An earlier version of coentrify, where the project has one.

### What Is Already There

- Nothing of the project's own is overwritten.
- A conflict between an existing instruction and a standard is surfaced.
- Every conflict is resolved before the set up.

### An Existing Project

An existing project does not get all its specs and tests written first.

- New work is specified and tested from the first day.
- Existing parts are documented when the work touches them.
- An old plan or list is dropped once each open ask on it has a place in the project's workflow. An ask to make something is open until that thing stands, however settled its content is ([Processing The Ideas](standards/tickets-workflow/processing-the-ideas.md)).
- Wild growth, such as every page with its own buttons and no style guide, is named to the director, with a phase to bring it together as the proposal ([Consolidation Is A Phase Of Its Own](standards/behavior/consolidation-is-a-phase-of-its-own.md)).
- A stack no module covers is named too, and its patterns are researched as the work meets them ([Research What No Standard Covers](standards/behavior/research-what-no-standard-covers.md)).
- A conflict or a question about the product is surfaced for the stakeholders.

### An Earlier Coentrify

Older copies of coentrify are in use, and some have grown into a version of their own. An earlier copy is noted and surfaced to the director.

- The current coentrify is adopted in full, and replaces the earlier copy once a fresh session proves it ([The Proof](#the-proof)).
- The project's own additions are analyzed one by one.
- An addition that still fits goes on top of the current standards.
- An addition that the update made irrelevant is listed for removal.
- A copy in the agent's own memory is looked for too, such as the memory folder of the project, that of the user and a personal rule file, since such a copy goes on speaking beside the new standards. What it holds that no standard says moves into the project first.
- Once the fresh session proves the new standards hold, the old copy goes. The director sees what is removed and says yes first, since a copy of the user's reaches other projects on the machine too, and one that still rests on it keeps it.
- An addition that holds beyond the project is filed with coentrify, where the project is a contributor ([File A Change With Coentrify](standards/behavior/file-a-change-with-coentrify.md)).

## Recommend

Every choice has a default, and the default is the recommendation. The [recommendations](recommendations.md) list the defaults and what to weigh for each.

- The Always modules in the recommendations are recommended for every project, starting with [Always Make No Mistakes](standards/behavior/always-make-no-mistakes.md).
- A stack module is recommended when the analysis finds the stack.
- A specific module, such as the game design laws, is picked by the director.
- A standard for one kind of project is picked by its title or its Relevant For list.
- Adoption grows with the phase: an idea takes the Always modules and a workflow, and the stack modules join once it is built.
- A standard that an adopted standard links to, in a module the project did not pick, is offered as an option.
- A standard the adopted ones rest on comes with them, such as The DEV Day with any dated record.
- A workflow is strongly recommended, since tracking the work is part of coentrify.
- Healing and updates are automatic, and for a contributor, filing with coentrify waits for the director.

A director with more than one project is asked for a house package, and offered to start one from what two projects share ([House Package](standards/architecture/house-package.md)). The answers in its `defaults.md` are taken as given, and named in the report.

## Choose

The agent shows the recommendations as one short list. The director accepts a default, picks another option, or overrides with something of the project's own. A part of an adopted standard the agent would leave out is in that list too, as a choice with its reason.

With `coentrify make no mistakes` the agent asks nothing. The agent takes every recommendation, and makes a best guess where there is none. A conflict is settled on a recommendation or a best guess too, and listed in the report.

How much is tested is asked once, with the minutes each choice takes, since nobody sees that price later ([Testing](recommendations.md#testing)).

## Set Up

- Install coentrify as a dev dependency, `npm install --save-dev coentrify`, so its source sits in the project, in `node_modules/coentrify/src`. A project without a `package.json` gets one.
- Copy the chosen standards into the `standards` folder of the project, in the same module folders, so the standards sit beside the code, with their entries in each module's `budget-exceptions.json`.
- Remove or change every link to a standard the project did not adopt.
- Write the index.
- Point the entry point at the index.
- Add the session check, and the Update Watch where the agent has a stop hook.
- Write `coentrify.json`.
- Write the decisions.
- Set up the `docs` folder.
- Create the wiki, where chosen.
- Switch off the agent's own commit attribution where it has a setting for it, as the No Attribution rule the director adopts with Commits asks ([Commits](standards/commits/commits.md#no-attribution)).
- Set every chosen standard up in full: wire the base script of each check it asks for into the project's hooks, list each under `checks` in `coentrify.json` as `tracked`, and build the rest from their specs in the [tools](tools/overview.md), in the project's own stack. A check a standard asks for without a base script or a spec is built from the standard's own words.
- Offer a setup script for personal content, where the director uses cloud sessions.
- Prove the entry point in a fresh session.

### The Links

A link to a standard the project did not adopt points at nothing. The unlink script from the [tools](tools/overview.md) removes every such link and keeps the words, in the standards folder `coentrify.json` names, and drops the line of such a standard from its overview. The unlink script lists each removed link that pointed at a section, which often carries a rule the page rests on, and the agent offers that standard.

### The Index

`standards/overview.md` lists the adopted modules, and every module has an overview of its own standards, with one line each. An agent reads a module's overview, and then a standard, when the work calls for it.

### Core Rules

The index opens with the Core Rules: the rules every task follows, in every session, read before anything else and held to like a check. The list starts with the core rules of coentrify. A project adds standards of its own to the list, and can take one off.

### The Entry Point

The entry point is the file an agent reads when a session starts, such as `AGENTS.md` or `CLAUDE.md`. The entry point gets one line that points at the index and at the commands in the installed package, `node_modules/coentrify/src/commands.md`, and holds no standards itself. A project without an entry point gets an `AGENTS.md`.

Where the agent can import a file, such as with `@` in `CLAUDE.md`, the entry point imports the index and every standard in the Core Rules, so they load without being asked for, in every agent and subagent.

The entry point imports the plan the same way, `@docs/development/plan.md`, which the setup writes with what the director wants first ([The Plan Page](standards/behavior/the-plan-page.md)). An agent that imports nothing is told there to read the plan at its start and after a compaction.

The entry point also says that the greeting shows at the top of the first closing reply once the project reaches a new coentrify version, shown as it is ([Greet](#greet)). The banner stands in a fenced block under that line, so a session shows it without opening another page, and a compaction leaves it where the entry point stays.

Where the agent has a stop hook, the Greet Check, a base script in the [tools](tools/overview.md), holds the greeting to the first closing reply in the main checkout once the project reaches a new version, wired for Claude Code as a `Stop` hook in `.claude/settings.json`.

In the tickets workflow, the entry point also states the chat rule in one line, since a compaction can take The Conductor's page away: the chat points to a ticket by its id, and never repeats what the ticket holds, a question's options above all ([The Conductor](standards/tickets-workflow/the-conductor.md#what-it-says)).

The entry point also says to read the Core Rules and the plan again after a compaction. An agent that reads its entry point again after a compaction, its imports included, as Claude Code does, needs nothing more. Elsewhere, where the agent supports hooks, a reload hook reads them again: Reload Core Rules, a base script in the [tools](tools/overview.md) for Claude Code, or one built from its spec for another app.

### The Session Check

Every session runs `coentrify check` at its start and after a compaction. The check says when `coentrify.json` is behind the installed coentrify, and what changed in between, and when npm has a newer coentrify than the one installed, and it never blocks. The check names each newer version once, to the conductor, and keeps the version it named in the git common dir, which every worktree shares. A check run by hand names the version each time and keeps nothing.

The check then names the session's role and the pages the session reads before its first reply. On the tickets workflow, a session in the main checkout is the conductor and reads [The Conductor](standards/tickets-workflow/the-conductor.md) and the [Work Workflow](standards/tickets-workflow/work-workflow.md), and a session in another worktree is a builder or a healer and reads [The Builder](standards/tickets-workflow/the-builder.md) and [Building A Ticket](standards/tickets-workflow/building-a-ticket.md). On the flow both read [The Flow](standards/flow/the-flow.md) beside their own page. On the simple workflow, the session reads the [Simple Workflow](standards/simple-workflow/overview.md) overview.

A hook hands the check its input on standard input, and the check reads two things from it:

- An `agent_id` says that the hook fired inside an agent, such as after a builder's compaction, which runs the hooks of the session that started it, in that session's folder. The check then gives a builder's pages, names no version and no session name, and keeps nothing.
- The records the harness keeps beside `transcript_path` say which agents the session started. A session that has started a builder is the conductor in a worktree too, and one that has not hears of no version there.

Where the project adopts [Name The Session After Its Project](standards/behavior/name-the-session-after-its-project.md), the check's last line gives the session's name, and the agent sets it. With `update` on `automatic`, the director's setting, the agent then raises coentrify where npm has a newer one, to the version the check names, past npm's cache, and brings the project up to date at once ([Commands](commands.md#coentrify-update)).

- Where the agent has a session start hook, such as Claude Code, the hook runs on `startup` and on `compact`, never on a resume, and runs the check through the project's npm scripts ([Thin Wrappers In CI And Hooks](standards/scripts/thin-wrappers-in-ci-and-hooks.md)).
- A long session meets neither a start nor a compaction for days. Where the agent has a stop hook, the Update Watch, a base script in the [tools](tools/overview.md), asks npm at most once an hour in the conductor's session, and starts the update on `automatic` once a newer coentrify is out, wired for Claude Code as a `Stop` hook in `.claude/settings.json`.
- Elsewhere, the entry point asks for the check at the start of a session, and for the session's name it prints.
- A session that starts without `node_modules`, such as one in a fresh cloud container, runs `npm install` first, and the entry point says so.

### The Coentrify File

`coentrify.json` holds the choices, the version and the state of every standard ([coentrify.json](coentrify-json.md)). Where the project has a pre-commit hook, the Coentrify JSON Check, a base script in the [tools](tools/overview.md), keeps the file true.

### The Decisions

`standards/decisions.md` holds the reasoning behind the choices, in free form: why a standard was adopted or customized, and what to revisit later, such as a module to adopt once the project switches stack. A standard or a module that was offered and waits for the director's answer stands under `## Offered`, so no offer drops out of sight.

### Personal Content

What is personal to the director, such as a role or a tone, stays out of the project. The standards travel with the repository, so a cloud session has all of them. For personal content in a cloud session, a setup script in the director's cloud environment writes a personal instructions file. What the director's projects share, a taste included, goes in a house package instead ([House Package](standards/architecture/house-package.md)).

### The Wiki

The wiki serves the docs and the standards as pages, so the director can read everything in one place. VitePress is recommended, or a similar tool that builds a site from markdown.

### The Proof

The session that sets coentrify up never sees its own entry point: a session reads it once, when it starts, and its subagents see only what it loaded. So the set up ends in a fresh session ([Always Verify Before Reporting Done](standards/behavior/always-verify-before-reporting-done.md)).

- Where the agent can start a new session itself, it does, and asks which Core Rules it holds, by name.
- Elsewhere, the report asks the director to open a new session and ask it: which Core Rules do you hold?
- What depends on the standards holding, such as removing an earlier copy, waits for that proof.

## Report

Report briefly: the choices that were made, what was set up, and the proof of the entry point, or the question for the director to ask a new session, which Core Rules it holds. The director stays in control, and can veto or change every choice.

A star on GitHub is a sign of use the director can give, beside the npm downloads. Mention the star once, with a link to the source that `coentrify.json` names, and leave it to the director.
