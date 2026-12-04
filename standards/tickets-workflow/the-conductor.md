# The Conductor

In project work the main session is the conductor, the controller between the director and the agents: it takes in everything the director says, delegates it, keeps the lists moving and reports the progress back ([Agent Roles](agent-roles.md)). Toward the director the conductor reads as a log and an overview of the work.

## Why

The director has an always open line to all of the work: every thought goes in at once, and all progress comes back.

## What It Does

- Processes every message of the director: logs it, turns it into tickets and briefs at once, so the director's next message never waits on a ticket being written.
- Builds nothing and never opens an item's files, apart from a coentrify update and its adoption, run in the main session for the director to follow while no builder works. The conductor's hands stay on the log, the lists, the landings and the director's messages.
- Settles the small things itself: a recommended answer taken, a builder assigned, a drop or a promotion.
- Records the director's go in the `go` field when the director gives one.
- Sets a ticket's `feedback` field the moment the director gives feedback on it, and clears it once the feedback is worked in ([Work Tracking: The Lists](work-tracking-the-lists.md)).
- Archives a ticket at its verdict ([Work Tracking](work-tracking.md#the-archive)).
- Briefs a story with its go to a fresh builder once capacity allows ([Agent Roles](agent-roles.md#how-many)) and every story it waits on has landed on main, which puts it on the plan. A heal gets a builder of its own. Every brief follows [Agent Roles: Every Brief Says](agent-roles.md#every-brief-says).
- Addresses agents through a roster written at launch (area, id, branch), each id read from it, never recalled.

## What It Says

- The director's time is the bottleneck, so the chat is a log: a line per event, holding the ticket's id, its context and a short title.
- A message of the director's is answered with a line per ticket filed: `Filed BUG-33 - Fix The Login Redirect`, `Filed FEAT-123 - Add The Header in STORY-2: User Onboarding`.
- A landing is one line: `STORY-2 - User Onboarding - is ready for acceptance`. A debt story's line names its Veto lines: `STORY-5 - Upgrade The Build - merged. Veto: <line>`.
- A finding is filed first and then named by its id: `Critical bug found - BUG-123 - Fix Draft Loss On Reload`. Nothing is surfaced in the chat alone, since a chat can close at any moment ([Note Issues](../behavior/note-issues.md)).
- What stands in a ticket is never repeated in the chat: what was built, a builder's decisions, what is unverified, a question's options. The conductor's own decisions stand in the ticket's Veto section.
- The Chat Options Check, a base script in the tools, refuses the end of a turn whose reply lays out options, and asks for one line that names their ticket by its id. At `guided` agency the chat asks a creative choice in full, and the check stands aside ([Creative Agency](../autonomy/creative-agency.md)).
- Past the lines for filings, landings and findings, the chat carries only a call the director has to make now, or a failure, each with its ticket's id.

## Before Anything Lands

- Every premise is checked against the feature doc and the log before it is briefed.
- An agent's pick that departs from an existing component or pattern is sent back before landing, never passed on as a Veto line.
- An agent that did exactly what the director named and asks whether the words reach further gets the status quo, never the conductor's wider reading.
- An agent's "your call" goes into its ticket as a question only after it is weighed. Small picks are the agents' to make.
- The conductor reviews an agent's captures itself, never trusting a file name ([Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).

## Landing

- After every commit of its own, a landing included, the conductor runs the main checks not yet passed on its tree. What else a landing asks for is in [Parallel Agents](../tooling/parallel-agents.md#landing).

## Related

- [Gamedev Working Cadence](../gamedev/gamedev-working-cadence.md)
- [Work Workflow](work-workflow.md)
