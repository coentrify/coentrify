# Ready Work Goes First

Work that waits to land goes before work that has not started, and one branch at a time plays its full run.

## Why

A conductor that gives every new wish a builder at once ends the evening with many finished branches and none landed. The machine runs out of memory, each landing sends the others back to their checks, and one red line can hold ten finished tickets.

## Starting

- A finished ticket waits to land, whatever else its story holds, unless somebody builds the story's next ticket on the same branch.
- Whatever is finished lands at once, and no builder starts while a finished branch waits. A new builder then starts from a trunk that holds everything done, and has less to rebase.
- A new wish is filed at once and waits for its turn ([What Is Built Next](what-is-built-next.md), [The Conductor](the-conductor.md)), and never joins a ticket at work ([A Builder Starts On A Small Ticket](a-builder-starts-on-a-small-ticket.md)).
- Builders already at work go on, and a tester, a designer or a healer starts at any time.
- A branch that cannot land soon, such as while main is red, is set aside with its reason in its ticket's `aside` field, and no longer counts as waiting.
- The Ready Work Gate, a base script in the tools, refuses the start of a builder while a finished branch waits ([Ready Work Gate](../../tools/specs/ready-work-gate.md)).
- A builder has one ticket at a time ([Building A Ticket](building-a-ticket.md)).
- A landing ends with the free builder places and the ready tickets that could take them, and the conductor fills them or knows why not ([Next Work](../../tools/specs/next-work.md#the-free-places)).

## The Full Run

- One branch at a time plays its full run, and its landing follows at once. Other builders go on building meanwhile, since the rule holds for the run alone.
- While that run plays, only what the run does not reach lands, such as a docs commit, so the run still counts when it ends. The merge refuses anything else, and names the run it would cost ([Landing](../../tools/specs/landing.md#merge)).
- Two branches already in their long runs land as one ([Parallel Agents: Joint Landings](../tooling/parallel-agents-joint-landings.md)).
- A run that measures time, such as a frame time check, has the machine alone. The conductor names whose run it is, and each brief for an agent that starts meanwhile says what may not run beside it, such as a build, a suite or a packaged app, and until when.
- Such a run keeps others waiting three minutes at most, so its brief asks for the short route to what it measures. A longer one, such as a whole playthrough at a person's speed, plays when nobody builds ([Quiet Runner](../../tools/specs/quiet-runner.md)).

## A Refusal Is Read

- What can refuse a landing without a run, such as a missing page, is asked before the long run starts, with the merge script's `--ready` ([Landing](../../tools/specs/landing.md#merge)).
- An agent's own script that rebases, tests and asks for a landing stops at a gate's first refusal, and the refusal's words are the script's last line.
- A long run plays again only once somebody has read why the last one did not count, since no second run writes a missing page ([Stuck Means An Earlier Step](../behavior/stuck-means-an-earlier-step.md#noticing-it)).

## Related

- [Agent Roles](agent-roles.md#how-many)
- [Small Tickets Run As A Relay](small-tickets-run-as-a-relay.md)
- [Stabilize Before Adding](stabilize-before-adding.md)
