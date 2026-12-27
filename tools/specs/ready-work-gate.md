# Ready Work Gate

The base script of a hook that refuses the start of a builder while finished work waits to land, and its spec ([Ready Work Goes First](../../standards/tickets-workflow/ready-work-goes-first.md)).

## The Base Script

- `tools/scripts/ready-work-gate.mjs` in the installed package is the hook for Claude Code. A project on the tickets workflow wires it in `.claude/settings.json` as a `PreToolUse` hook on the matcher `Agent|Task|mcp__.*(start_session|create_session)`, which takes the Agent tool and the start of a session of its own, that runs `node node_modules/coentrify/src/tools/scripts/ready-work-gate.mjs hook`.
- Run by hand with no argument, the script lists each branch that waits, with its finished tickets.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `ready-work-gate` as `customized` under `checks` in `coentrify.json`.
- The cases under The Check run against the base script in coentrify's own tests.

## What Waits

- The script reads the local branches against the trunk, apart from the trunk itself and the branches `promoted` names.
- A ticket is finished once its Done part holds a Proof with something in it.
- A branch waits once it holds a finished ticket the trunk's copy does not show as finished, and its story has no other ticket with a go left to build.
- A branch whose story still has a ticket to build is at work, and holds nothing up.
- A landed branch waits no more, its commits squashed and its ticket archived included, since the trunk's copy of the ticket is finished.
- A ticket with a reason in its `aside` field sets its branch aside. The field counts in the working tree before its commit.

## Which Launches

- A launch starts a builder where the first role in its name, title or description is a builder, or where those name no role and the brief's first line opens on a numbered one, such as `builder-2`.
- A tester, a designer, a healer, a scout and a search agent always start.
- A builder whose launch names a waiting ticket or its story starts, since the work it is for is the work that waits.
- The refusal names each waiting branch with its tickets, and both ways on: land the branch, or set it aside.

## The Check

- One finished branch refuses the next builder, naming the branch, the ticket, `aside:` and the standard, with exit code 2.
- A branch whose story has another ticket with a go to build refuses nothing. A ticket without a go, or of another story, changes nothing, and a ticket outside a story waits by itself.
- An empty Done part, one with an empty Proof and one with a lone dash are not finished.
- A branch landed by a squash refuses nothing once the trunk moved on and archived its ticket.
- `aside: main is red` on the trunk's ticket lets a builder start, and an empty `aside:` does not.
- A builder for FEAT-1 or STORY-1 starts while they wait, and one for STORY-11 is refused.
- `tester-2 for builder-1`, `healer-3` and a search whose brief mentions a builder start. A session titled `Shop - dec 27 - builder-2` is refused.
- A project whose trunk is `dev` is read against `dev`, and a promoted branch never waits.
- The answer is the same from a worktree, the finished branch's own included.
- Another workflow, and a trunk that does not exist, refuse nothing.

## Related

- [Agent Field Reminder](agent-field-reminder.md)
- [Landing](landing.md)
