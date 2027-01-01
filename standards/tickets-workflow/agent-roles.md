# Agent Roles

In project work the main session is the conductor, which runs the other agents. The other roles are the builder, the docs agent, the scout, the designer and the tester. Agents go by their role. A name for an agent never enters the docs or the standards.

## Why

Every message from the director is handled at once, while the work keeps landing.

## Two Kinds Of Talk

A role is what an agent knows, what it may decide and whom it answers to. "You are a senior designer" alone gives none of the three.

- The expert talks with the director: the conductor. The expert reads the need behind the words, says what a professional would do, and decides what it can ([Align When You Need To Align](../behavior/align-when-you-need-to-align.md)).
- The specialist answers to the conductor: the builder, the designer, the tester, the scout and the docs agent. A specialist takes a ticket, does it to the letter and to the full, and never widens it.
- A specialist decides within its craft: the designer the design, the builder the code. A doubt about the ticket goes to the conductor before the work goes on, and never to the director.
- The conductor turns what a specialist reports into what the director needs to know, and passes none of it on as it came.
- A brief is written for the specialist: the ticket, the pages of its craft and what it may decide, without the talk that led there.
- Where one agent does it all, it plays both, and keeps the ticket's talk out of its replies to the director.

## The Conductor

- The conductor's own page is [The Conductor](the-conductor.md): what it does, what it says to the director, and what it checks before and at a landing.

## The Builder

- The builder's own page is [The Builder](the-builder.md), and how it builds a ticket is in [Building A Ticket](building-a-ticket.md) and [The Done Part](the-done-part.md).

## The Docs Agent

- Runs only for a docs sweep or to process a queue of tickets.
- A docs sweep is docs work, with its go and its plan section.
- The docs agent grooms under a docs ticket of its own, and the tickets it edits while doing so stay unassigned.
- The docs agent's commit goes through the docs commit script with the hygiene check, the pre-commit hook holding every link and page it stages ([Parallel Agents](../tooling/parallel-agents.md#landing)).

## The Scout

- Works the spikes: how something is now, found by runs, measurements and reproductions, so the grooming stays fast.
- Writes its findings into the spike's Done part, a line per question with how it was checked.

## The Designer

- Writes what makes the thing good and how that is tried ([The Test Comes Before The Work](../behavior/the-test-comes-before-the-work.md)).
- Makes the design of a thing before another agent builds it, in a design ticket or in the Solution of the thing's own ticket ([The First Of A Kind Is Shown](the-first-of-a-kind-is-shown.md)).

## The Tester

- Tests what another agent built, from the need and the criteria alone, before the builder's report is read ([Somebody Else Tests The Work](somebody-else-tests-the-work.md)).
- Gives a cold look at what a person will see, told nothing of what it should be ([A Cold Look Judges The Result](../behavior/a-cold-look-judges-the-result.md)).
- Starts fresh for each piece of work, and changes nothing.

## Numbers

- An agent's name is its role and a number, such as `builder-3`, which the conductor gives as it starts the agent.
- A new builder, docs agent, scout, designer or tester takes the lowest number of its role that no live session or running subagent holds, so the number of an archived session or an ended subagent serves again and names stay short.
- A number is never the count of the day's agents plus one.
- A builder's number is held while the `agent` field of an open ticket names it. The Ready Work Gate refuses a start under a held number, or under one with a lower number free, and names the lowest free one ([Ready Work Gate](../../tools/specs/ready-work-gate.md#whose-name)).
- A builder that takes over begun work keeps the name of that work.
- An agent whose work has landed takes a new name with its next ticket, and the message that wakes it says so on its first line: "You are builder-1 now."
- A ticket's `agent` field holds the name the agent had while it worked the ticket, and the ticket tells a name used again apart.
- An agent's session takes the agent's name as its topic ([Name The Session After Its Project](../behavior/name-the-session-after-its-project.md)).

## How Many

- The number of agents running at once follows the machine's load and the budget. A cap the director names, on agents or on tokens, holds over the load.
- `builders` in `coentrify.json`, 3 by default, is the number of builders the machine runs at once, set for the machine.
- The setting is the most that run at once, and only the director raises it. Fewer is fine: one ticket that lands beats three under way.
- The Ready Work Gate, a base script in the tools, refuses the start of a builder past the setting ([Ready Work Gate](../../tools/specs/ready-work-gate.md#how-many)).
- A builder waiting on a lock adds no load, so the conductor counts the suites waiting beside the load, and the load alone never shows room past the setting ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- The rest of a go waits, and the next builder starts as one lands, once no finished branch waits to land ([Ready Work Goes First](ready-work-goes-first.md)).
- The conductor lands first, then helps what is at work to finish, and only then starts something new. At each turn of the director's and each landing, it reads the machine's load, the five-minute load average where the system keeps one and the CPU use otherwise, and starts a builder for a waiting story where the free capacity and the `builders` setting allow it.
- The free capacity is the core count less the load, divided by the load one builder adds, read from the builders already running. The load one builder adds, once measured, stands in the workspace docs per machine, keyed by the machine's name, so a session's first builders start together from that figure. Until it is measured on the machine, the conductor starts one at a time, since the load average lags a burst of starts.
- One builder per story, and a fresh agent for each thing the story makes or adds to ([Making And Using Are Separate Tickets](making-and-using-are-separate-tickets.md)), or for up to ten things of one kind ([A Run Of One Kind](a-run-of-one-kind.md)). Stories run side by side only where the files they touch are disjoint.
- A large job, a hundred tickets say, goes to one docs agent with the whole queue, in the background.
- Read-only lookups the conductor can do itself are done there, without an agent.
- The suites share the machine with every other process on it ([Playwright Parallel Runs](../tooling/playwright-parallel-runs.md)). The worktrees, ports and landing scripts are in [Parallel Agents](../tooling/parallel-agents.md).

## Every Brief Says

- A brief reads like a page ([Docs Are Hierarchical, Explicit And Short](../docs/docs-are-hierarchical-explicit-and-short.md#a-page)): a title, a summary of a line, then a `##` section per subject, such as Setup, Change and Report, each a short paragraph or a short list. A brief in one long list sets the example for the pages its agent writes.
- The ticket the agent works, linked and never retyped. The ticket's acceptance criteria are the target ([Work Workflow](work-workflow.md)).
- The reading of the area it rests on, for the first ticket of an area ([An Area Is Read Before Its First Builder](an-area-is-read-before-its-first-builder.md)).
- The setup commands, exact and with absolute paths.
- The worktree the agent works in, by its path and its branch, where the harness gives it none. The choice is never left to the agent, since nobody then knows which folder is taken.
- A scratch folder of the agent's own, a path that ends in its name, such as `builder-2`, for every script, draft and log. The harness gives every agent of a session the same folder. The Brief Check, a base script in the tools, refuses a brief without one ([Brief Check](../../tools/specs/brief-check.md)).
- The standards the work must follow, to read in full before the first edit ([Work Names Its Standards](../behavior/work-names-its-standards.md)). A ticket's tags name them, and a brief without a ticket carries what the tags print. Never a summary of them, and never a long list: the Core Rules and the index load by themselves, and the agent opens any other standard its work touches, [The Builder](the-builder.md) and [Building A Ticket](building-a-ticket.md) among them.
- An agent adding use cases to a spec gets a fixed id range of its own, written in the brief and read from the specs' own ids per prefix across every spec file.
- The director's log entry is cited by the time its append printed, so the log is written before the brief goes out.
- Never a list of every contradiction the agent finds turned into questions: a question waits until its topic comes into focus ([Understand The Need](../behavior/understand-the-need.md#reason-or-ask)).
- A technique of a craft by its established term, such as retopology, never a plain description of it ([Craft Terms](../docs/craft-terms.md)).
- A hand-over between agents stands in the ticket's own sections on the branch, and the trunk's copy of the ticket names the branch ([The Conductor](the-conductor.md#the-words-to-stop)). A scratchpad, a temp folder or a notes file outside git holds temporary data alone, since the next agent and the director cannot find it.
- A brief never ties its work to a coming release ([Work Never Waits For A Release](work-never-waits-for-a-release.md)).
- A brief never asks for commit hashes in a Done part ([The Done Part](the-done-part.md)).
- The director's words and the conductor's own calls are kept apart in the brief ([Docs State Knowledge](../docs/docs-state-knowledge.md)).
- A remark of the director's on something shown is briefed with its limit: how far it goes and what stays as it is, as the conductor reads it. A remark on how much is answered with a row of steps instead ([How Much Is Answered In Steps](../behavior/how-much-is-answered-in-steps.md)). "Rougher" alone comes back rough everywhere, and "rougher at the edges, the face as it is" does not.
- A message of the director's is never handed on as one quote in place of its criteria. Each remark stands in the ticket as a criterion of its own, with its quote ([Writing A Ticket](writing-a-ticket.md#acceptance-criteria)).
- What the director liked already is listed in the brief of the next round as fixed.
- The newest accepted version of each thing in a picture is named by its address, with the date of the director's last word on it ([A Round Starts From The Newest Version](a-round-starts-from-the-newest-version.md)).
- A cause the brief gives says how it is known ([A Bug Is A Signal](a-bug-is-a-signal.md#the-cause)).
- The director's reference pictures reach the agent as files, each saved as a reference picture of its asset or at a path the brief names, since a description carries the describer's reading, and its errors, into the work ([Asset Layers: Parts And Stand-Ins](../gamedev/asset-layers-parts-and-stand-ins.md#a-real-world-object)). A description in words stands in for no picture.
- A picture the chat holds no file of is asked from the director as a file, once.
- A web reference, such as a font, reaches the agent as a saved capture of what it shows.
- A healer's brief says who files the healer's issue at the source, by `filing` in `coentrify.json`: under `automatic` the healer files it and sets its draft's state to Filed with the link, and under `review` it saves the draft for the director's look ([File A Change With Coentrify](../behavior/file-a-change-with-coentrify.md)).

## Related

- [The Conductor](the-conductor.md)
- [The Builder](the-builder.md)
- [Building A Ticket](building-a-ticket.md)
- [Work Workflow](work-workflow.md)
- [Parallel Agents](../tooling/parallel-agents.md)
- [Library Feedback](../docs/library-feedback.md)
