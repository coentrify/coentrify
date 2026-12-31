# Ready Work Gate

The base script of a hook that refuses the start of a builder while finished work waits to land, on no ticket with a go, on a ticket that is not small, past the number the project runs at once, under a name that is not the lowest free one or ahead of what waits longer, and its spec ([Ready Work Goes First](../../standards/tickets-workflow/ready-work-goes-first.md), [A Builder Starts On A Small Ticket](../../standards/tickets-workflow/a-builder-starts-on-a-small-ticket.md)).

## The Base Script

- `tools/scripts/ready-work-gate.mjs` in the installed package is the hook for Claude Code. A project on the tickets workflow wires it in `.claude/settings.json` as a `PreToolUse` hook on the matcher `Agent|Task|SendMessage|mcp__.*(start_session|create_session)`, which takes the Agent tool, a message to an agent and the start of a session of its own, that runs `node node_modules/coentrify/src/tools/scripts/ready-work-gate.mjs hook`.
- Run by hand with no argument, the script lists each branch that waits, with its finished tickets.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `ready-work-gate` as `customized` under `checks` in `coentrify.json`.
- The cases under The Check run against the base script in coentrify's own tests.

## What Waits

- The script reads the local branches against the trunk, apart from the trunk itself and the branches `promoted` names.
- A ticket is finished once its Done part holds a Proof with something in it. On the trunk any Done part with something in it counts, since a ticket may have landed before the Proof existed.
- A branch waits once it holds a finished ticket the trunk's copy does not show as finished, whatever else its story still holds.
- A branch is at work, and holds nothing up, while somebody builds another ticket of the story on it. Such a ticket has its go, is not finished, and names an agent in the working tree that also holds the finished one, or has begun on the branch: a commit there carries its id or changes its page.
- A landed branch waits no more, its commits squashed and its ticket archived included, since the trunk's copy of the ticket is finished.
- A ticket with a reason in its `aside` field sets its branch aside. The field counts in the working tree before its commit.

## Which Launches

- A launch starts a builder where the first role in its name, title or description is a builder, or where those name no role and the brief's first line opens on a numbered one, such as `builder-2`.
- A tester, a designer, a healer, a scout and a search agent always start.
- A builder whose launch names a waiting ticket or its story starts, since the work it is for is the work that waits.
- The refusal names each waiting branch with its tickets, and both ways on: land the branch, or set it aside.

## Which Messages

- A message can give a builder work, so the gate reads messages too. The agent a message goes to is looked up by its id or its name in the records the harness keeps beside the session's transcript, which also say whether an agent has finished. A session of its own is read by its title, and is at work while an open ticket names it.
- A message to a builder that has finished is a start, held to everything a start is, apart from work of its own.
- Work of a builder's own is an open ticket whose branch stands and whose page names the builder. Where the page names nobody, a message that named the ticket to the builder makes it its own.
- A builder that ended its turn halfway through such a ticket goes on with it by a message that names the ticket, its story or an ask above it, whatever waits to land. A second ticket in the same message is held like a start.
- The name of an agent is the last one a message gave it, its brief included.
- A message to a builder at work is held for each ticket it names that has its go, no branch and no earlier message to that builder, the brief included: by its size, the plan and its place in line. Every other ticket passes, since the builder is on it.
- A branch is a ticket's where its name holds the id of the ticket, its story or an ask above it, or where a commit on it is made for the ticket.
- A message to anyone but a builder, one that names no ticket and one whose tickets are all finished pass, so a builder can be asked about what it made. A message that only asks something else leaves the ticket's id out.

## Which Tickets

- A builder's launch names a ticket with its go, or a story with such a ticket, in an id such as `FEAT-12`. A launch that names none refuses, and so does one whose tickets are not filed or have no go.
- A ticket without a go beside one that has it changes nothing, since a brief may name what its ticket rests on.

## How Many

- A builder is at work while the `agent` field of a ticket names it, such as `builder-2`, and the ticket has its go, no Proof and no reason under `aside`. An archived ticket is over, and so is one whose Done part is written on the trunk, with a Proof or without one. One builder counts once, whatever number of tickets it holds.
- A launch refuses once as many are at work as `builders` in `coentrify.json` says, 3 by default.
- A builder whose own ticket the launch names is not counted, since the launch takes that ticket over.
- The refusal names each builder with its tickets. A builder that is gone is taken out of the field, so its tickets wait for a builder again, and only the director raises `builders`.

## Whose Name

- A builder's start under a number refuses while a lower number is free, or while an open ticket of another start names it, and gives the lowest free name ([Agent Roles](../../standards/tickets-workflow/agent-roles.md#numbers)). A start with no number passes.
- The name is judged last, so a start refused for its name alone starts under the one given.
- A number counts as taken by the `agent` field of an open ticket, by a start in the same batch and by the record of a builder at work, so a second builder can start before the first one's ticket is written. The record alone refuses no start under its number, since an agent that was stopped can look at work.
- A start that takes over a ticket with a branch keeps the name on its page.
- A message to a finished builder counts as a start under the builder's name, or under the one its first line gives, "You are builder-1 now." The builder keeps its own name while a ticket of its own is open.
- On the flow a worktree says that a builder is at work and not under which name, so each one leaves room for one lower number.
- Only a builder's number is held, since the tickets name no tester and no scout. A commit that writes the `agent` field is not held to it: a lower number can fall free between a right start and that commit.

## Whose Turn

- The work a launch names has its place in the line [Next Work](next-work.md) prints. A place further back than `builders`, 3 by default, refuses, so a conductor picks among the first few and never past them.
- The refusal shows the first in line, and the way on where the director asked for it now: `priority: now, <the log entry>` ([What Is Built Next](../../standards/tickets-workflow/what-is-built-next.md#now)).
- Work that is not in line, such as a ticket a builder already holds, passes, since the launch takes it over.

## The Plan

- The gate reads the plan from disk at each launch, so what a session or a summary remembers of it changes nothing ([Next Work](next-work.md#the-plan)).
- Work outside the plan refuses. The refusal names the page, the first in line, and the ways on: that work, more of the plan made ready, a plan changed in the same turn where the director put this first, or `priority: now, <the log entry>`.
- Work a stop holds refuses with the stop's name, and says that the director alone ends it.
- Work in the rest of the line refuses while work of a part before it is in line. A builder that has started leaves the line once the `agent` field of its ticket says so.
- A ticket whose page names an agent is held like any other, since a start is never a builder that goes on. Next Work leaves such a ticket out of its line.
- An update of coentrify passes the parts on `update: automatic`, and no stop ([Next Work](next-work.md#the-plan)).

## Which Sizes

- The gate reads the size of each ticket a builder's launch names, and of each ticket of a story the launch names. A ticket filed and not yet committed counts.
- A ticket with no go, and one whose Done part holds a Proof on the trunk or on any branch, passes at any size.
- A size that opens with `small` passes, in quotes or not. A size of medium or large refuses, and so does none.
- `size: 'large, uncut: <reason>'` passes, and `uncut:` with no reason does not.
- A size with `uncut:` outside quotes refuses, since its second colon stops the wiki's build. The refusal gives the line to write, in double quotes where the reason holds an apostrophe.
- The refusal names each such ticket with its size, and both ways on: cut the ticket, or say why it cannot be cut.
- The gate cannot tell a ticket the brief gives from one it only mentions, so a brief leaves out a large ticket that is not the builder's.

## The Check

- One finished branch refuses the next builder, naming the branch, the ticket, `aside:` and the standard, with exit code 2.
- A branch waits also while its story has another ticket with a go to build, and refuses nothing once an agent has begun that one on the branch, or holds both.
- A ticket of the story at work on another branch, or begun by an agent that is gone, holds no landing up. A ticket without a go, or of another story, changes nothing, and a ticket outside a story waits by itself.
- An empty Done part, one with an empty Proof and one with a lone dash are not finished.
- A branch landed by a squash refuses nothing once the trunk moved on and archived its ticket.
- `aside: main is red` on the trunk's ticket lets a builder start, and an empty `aside:` does not.
- A builder for FEAT-1 or STORY-1 starts while they wait, and one for STORY-11 is refused.
- `tester-2 for builder-1`, `healer-3` and a search whose brief mentions a builder start. A session titled `Shop - dec 27 - builder-2` is refused.
- A project whose trunk is `dev` is read against `dev`, and a promoted branch never waits.
- The answer is the same from a worktree, the finished branch's own included.
- With a plan that names one ticket, a builder on another refuses, naming both. A builder on the plan's ticket and on a red trunk start. A builder on a ticket outside the plan, or on one a stop holds, refuses with its `agent` field empty and with it filled.
- With "The rest of the line" after that ticket, other work refuses until the ticket's page names its agent, and starts then. With a stop on its type, the same work refuses and the stop is named.
- A small ticket starts. A medium one, a large one and one with no size are refused, each named with its size.
- `'large, uncut: every page changes at once'` and `small, was medium` start, and `'large, uncut:'` does not.
- `large, uncut: every page changes at once` outside quotes is refused with the same words in quotes, and a finished ticket with it starts its builder again, to land.
- Of a story, only the tickets with a go that are left to build are read, and a ticket of another story is not.
- A large ticket finished on its branch starts its builder again, to land.
- A large ticket not yet committed is refused, and a designer sent to cut it starts.
- "Fix the crooked header" with no ticket refuses, and so do a ticket without its go and one nobody filed. A scout with the same brief starts.
- With three builders at work the fourth refuses, naming each with its tickets, and starts where `builders` is 4.
- A builder with two tickets counts once, and a finished ticket's builder and a tester do not count.
- A ticket that landed before the Proof and still names its builder holds no builder back, with the name or without it. The same ticket with an empty Done part, or with one that stands on a branch alone, does.
- A launch that names the ticket of a builder that is gone starts.
- Of four tickets, the one with the newest go refuses, naming the three before it, and starts once it says `priority: now` with its log entry.
- Where `builders` is 1, only the first in line starts.
- A ticket whose builder is gone is taken over wherever it stands.
- With nobody at work, `builder-70` refuses and names `builder-1`. With `builder-1` on an open ticket, `builder-2` starts, and `builder-1` and `builder-3` refuse. Once that ticket is finished, `builder-1` starts again.
- `builder-70`, written on its ticket before the start, refuses, and starts once the ticket has a branch.
- `builder-2` starts beside `builder-1` in one batch, and while the record of `builder-1` says that it is at work. Once that one has finished, `builder-2` refuses.
- A message with a ticket outside the plan refuses to a builder that has finished, and passes where it names a landed ticket, no ticket, or goes to a tester or the conductor.
- To a builder at work, the same message passes for the ticket of its brief and for one whose branch stands, and refuses for a third.
- A message that wakes `builder-5` for a new ticket refuses, names `builder-1`, and passes with "You are builder-1 now." on its first line. `builder-3` is woken for its own open ticket under its name.
- While another branch waits to land, a finished builder goes on with its own ticket, by the ticket or by its story. The message refuses with a second ticket in it, one of the same story included, for a ticket of its own with no branch, for the ticket of another builder, and once its own work has ended.
- On the flow a finished builder goes on with the ticket its brief named, once the branch of that ticket stands.
- Another workflow, and a trunk that does not exist, refuse nothing.

## Related

- [Flow](flow.md)
- [Agent Field Reminder](agent-field-reminder.md)
- [Landing](landing.md)
