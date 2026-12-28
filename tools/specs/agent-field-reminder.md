# Agent Field Reminder

The base script of a hook that reminds the conductor, right after a launch, to write the started agent into each ticket's `agent` field, and its spec ([The Conductor](../../standards/tickets-workflow/the-conductor.md)).

## The Base Script

- `tools/scripts/agent-field-reminder.mjs` in the installed package is the hook for Claude Code. A project on the tickets workflow wires it in `.claude/settings.json` as a `PostToolUse` hook on the matcher `Agent|Task|mcp__.*start_session`, which takes the Agent tool and a desktop app's session start, that runs `node node_modules/coentrify/src/tools/scripts/agent-field-reminder.mjs`. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `agent-field-reminder` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- After every call that launches an agent, where the agent's app supports such a hook.
- A call the harness refused runs no such hook, so a refused launch gets no line.
- A project on another workflow gets no line, the flow included, where the branches say who is at work.

## What It Does

- The hook reads every text value of the call's input, at any depth, and finds the ids of the workflow's types: FEAT, BUG, DEBT, HEAL, DOCS, SPIKE, GAME, LORE, EPIC and STORY, a dash and a number.
- A launch that names an id answers with one line of `additionalContext`: write the started agent's name into the `agent` field of each ticket it was given, on main, before the turn ends, naming the ids once each.
- A launch that names no id, such as a search subagent, gets no line.
- The hook reminds and never refuses: a `Stop` check would have to tell the tickets a brief gives from the ones it only links.

## The Check

- A launch whose brief names STORY-12, FEAT-214 twice and BUG-31 answers with one line that names STORY-12, FEAT-214 and BUG-31 once each and The Conductor. A word such as UTF-8 names no ticket.
- A launch whose brief names GAME-4 and LORE-7 names both.
- A launch that names no ticket prints nothing, and so does a launch in a project on another workflow.
