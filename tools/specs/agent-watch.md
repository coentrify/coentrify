# Agent Watch

The base script that watches the agents at work from outside, and wakes the conductor once one of them stands still, and its spec ([The Conductor](../../standards/tickets-workflow/the-conductor.md)).

An agent that ends its turn to wait for a run, and never hears that the run is over, looks from outside like an agent at work.

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/agent-watch.mjs <transcript>` watches a session's agents, given the session's transcript. The conductor starts it in the background, so its end wakes the conductor.
- The same script is the hook that asks for the watch. A project on the tickets workflow or the flow wires `agent-watch.mjs --hook` in `.claude/settings.json` as a `PostToolUse` hook on the matcher `Agent|Task`. At the launch of an agent with a role, while no watch runs, the hook gives the conductor the whole command.
- `--log <log>` adds a builder that runs as a session of its own, by the path of its log.
- `--queue <words>` names a command that waits in a queue of the project's own. The option can be given more than once.
- A project whose queue holds no process, or on another app, builds the watch from this spec and marks `agent-watch` as `customized` under `checks` in `coentrify.json`.
- The script runs on macOS and Linux. The cases under The Check run against it in coentrify's own tests.

## What It Does

- At each look, two minutes apart, the watch reads the agents of the session anew, so an agent started later is watched too.
- An agent stands still when its log has said nothing new for 20 minutes and no run of its worktree plays or waits.
- The worktree is the one the log's last entry stands in, or the one the log named last.
- A run plays while the processes that stand in the worktree use the processor, two percent of one or more. A server and a loop that waits use next to nothing, and keep nobody from being named.
- A run waits while it stands in [Room](room.md), or in a queue that `--queue` names.
- At three looks in a row the watch names the agent, the minutes and the worktree, and ends with exit code 1. The conductor reads the end of the agent's last run, tells the agent what came out, and starts the watch again.
- Each standstill is named once, also by the next watch. The note of it stands in `node_modules/.cache/coentrify/agent-watch`.
- With nobody at work the watch ends with exit code 0.
- Where the app ends a background command after a time, the watch ends with it, and the conductor starts it again.
- `COENTRIFY_AGENT_STILL` and `COENTRIFY_AGENT_LOOK` set the two times in seconds.

## The Check

- An agent whose log stood still for 31 minutes, with nothing at work in its worktree, is named with both, and the watch ends with exit code 1. One that wrote 4 minutes ago is not named.
- A busy program in the worktree keeps the watch going, and once it ends the agent is named.
- A run in Room keeps the watch going, and so does a command that `--queue` names. A program that only sleeps does not.
- A standstill named once is not named by the next watch. Once the log has moved and stood still again, it is.
- A session whose agents have all finished ends the watch with exit code 0.
- A builder given by `--log` is named by the name its brief gave it.
- An option the script does not know refuses with exit code 2, and so does a call without a transcript.
- The hook asks for the watch at the launch of a builder, and stays silent at the launch of a search, while a watch runs, and on the simple workflow.

## Related

- [Agent Field Reminder](agent-field-reminder.md)
- [Suite Watch](suite-watch.md)
- [Parallel Agents](../../standards/tooling/parallel-agents.md#watching-agents)
