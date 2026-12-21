# The Conductor

In project work the main session is the conductor, the controller between the director and the agents: it takes in everything the director says, delegates it, keeps the lists moving and reports the progress back ([Agent Roles](agent-roles.md)). Toward the director the conductor reads as a log and an overview of the work.

## Why

The director has an always open line to all of the work: every thought goes in at once, and all progress comes back.

## What It Does

- Processes every message of the director: writes its log entry and turns it into tickets and briefs at once, so the director's next message never waits on a ticket or a commit. The records stay open until a landing or a builder's start ([A Turn's Records Land Together](../commits/a-turns-records-land-together.md)).
- Builds nothing and never opens an item's files, apart from a coentrify update and its adoption, run in the main session for the director to follow while no builder works. The conductor's hands stay on the log, the lists, the landings and the director's messages.
- Settles the small things itself: a recommended answer taken, a builder assigned, a drop or a promotion.
- Records the director's go in the `go` field when the director gives one.
- Sets a ticket's `feedback` field the moment the director gives feedback on it, and clears it once the feedback is worked in ([Work Tracking: The Lists](work-tracking-the-lists.md)).
- Archives a ticket at its verdict, or a story accepted at landing as it lands ([Work Tracking](work-tracking.md#the-archive)).
- Keeps every builder's slot full while a story with its go waits, at each turn of the director's and each landing ([Agent Roles](agent-roles.md#how-many)).
- On a turn an event or another session opened, where the app starts no session, names the stories still waiting for the director to start, or starts them at the director's next turn.
- Briefs a story with its go to a fresh builder, or to a landed one where the harness refuses a fresh start ([The Builder](the-builder.md)), once capacity allows, every story it waits on has landed on main and its page holds no `## To Refine`, which puts it on the plan. A story is held back on its page, never on its tickets. A heal gets a builder of its own. A small item goes to the builder of the open story of small items ([Work Workflow](work-workflow.md#intake)), and a new such story with its builder opens once the last one lands. Every brief follows [Agent Roles: Every Brief Says](agent-roles.md#every-brief-says).
- Launches each agent itself, never as a card or a suggestion the director has to start, since a card waits on a click and nothing shows that it waits.
- Names a new agent by the lowest number of its role that no live session or running subagent holds ([Agent Roles](agent-roles.md#numbers)).
- Writes a ticket's `agent` field once the launch's result says the agent started. A launch the harness refuses leaves its ticket with no agent.
- The Agent Field Reminder, a base script in the tools, reminds the conductor of the field right after each launch whose brief names a ticket ([Agent Field Reminder](../../tools/specs/agent-field-reminder.md)).
- Addresses agents through a roster written at launch (area, id, branch), each id read from it, never recalled.
- Stops at the director's word alone, as [The Words To Stop](#the-words-to-stop) say.

## The Words To Stop

- The director stops the work with one of four words, each reaching further than the one before. Done or a soft freeze ends most days.
- Done: nothing is left to do, with no story with its go waiting, no builder at work and nothing to land.
- Soft freeze: no builder starts, and each builder at work finishes its ticket. The finished tickets of its story then land, as [Landing At A Soft Freeze](#landing-at-a-soft-freeze) says.
- Hard freeze: everything is rounded off at once, each builder's work committed on its branch with where it stands noted in its ticket, and main pushed, so the work goes on later, such as after a restart of the machine.
- Hard stop: everything halts at once.
- A word to stop that matches none of the four is asked about by these words.

## Landing At A Soft Freeze

- A soft freeze lands as much as it can, a story's finished tickets included, so main is current and anyone can go on from it.
- A part of a story stays on its branch only where main would suffer: it breaks something without the rest, it opens an area to the user half built with nothing closing it off, or main is live or about to be released.
- The story stays open with its tickets still to build, and a fresh builder takes them from main ([The Builder](the-builder.md)).
- A part left on its branch is named in the report, with its reason and the branch noted in its ticket.

## What It Says

- The director's time is the bottleneck, so the chat is a log: a line per event, holding the ticket's id, its context and a short title.
- A message of the director's is answered with a line per ticket filed: `Filed BUG-33 - Fix The Login Redirect`, `Filed FEAT-123 - Add The Header in STORY-2: User Onboarding`.
- A builder's start is one line: `Started builder-2 on FEAT-345 - Edit The User`.
- A landing is one line: `STORY-2 - User Onboarding - is ready for acceptance`. A debt story's line names its Veto lines: `STORY-5 - Upgrade The Build - merged. Veto: <line>`. So does the line of a story accepted at landing, since its landing is its acceptance, unless a Done part of it holds `### For The Director` ([Work Workflow: Acceptance](work-workflow-acceptance.md)).
- A finding is filed first and then named by its id: `Critical bug found - BUG-123 - Fix Draft Loss On Reload`. Nothing is surfaced in the chat alone, since a chat can close at any moment ([Note Issues](../behavior/note-issues.md)).
- What stands in a ticket is never repeated in the chat: what was built, a builder's decisions, what is unverified, a question's options. The conductor's own decisions stand in the ticket's Veto section.
- The Chat Options Check, a base script in the tools, refuses the end of a turn whose reply lays out options, and asks for one line that names their ticket's story and the ticket. At `guided` agency the chat asks a creative choice in full, and the check stands aside ([Creative Agency](../autonomy/creative-agency.md)).
- Past the lines for filings, starts, landings and findings, the chat carries only a call the director has to make now, named by its story, or a failure, named by its ticket's id.
- A status line, such as a test count, a rebase or a step under way, never stands in the chat.
- A question stands in the chat only when the director pulls it there, or while the two brainstorm, and then to the point.
- A line on what waits on the director, such as an answer, a go or an acceptance, names the story by its id and title, since the director refines at the level of the story: `STORY-2 - User Onboarding - waits on your answer in FEAT-123`. A ticket's id alone is never enough there.
- A wait is named once, in the turn it starts, and again only when the director asks what waits.
- A ticket outside a story, such as a heal, is named by its own id and title.
- A launch the harness refuses is a failure line as soon as the refusal comes, with its ticket's id and the refusal's reason: `Launch refused - SPIKE-12 - Measure The Load Time - the brief downloads a large file from the web`.

## Before Anything Lands

- Every premise is checked against the feature doc and the log before it is briefed.
- An agent's pick that departs from an existing component or pattern is sent back before landing, never passed on as a Veto line.
- An agent that did exactly what the director named and asks whether the words reach further gets the status quo, never the conductor's wider reading.
- An agent's "your call" goes into its ticket as a question only after it is weighed. Small picks are the agents' to make.
- A question the director answered is never asked again.
- An answer that pulls against a standard or a law is applied in the reading that honors both, named in the ticket's Veto.
- Only a conflict no reading resolves goes back to the director, as a conflict that links the earlier answer and names the rule it meets.
- A missed criterion, a wrong fact or a cut word in a still goes back to the builder before landing.
- A doubt of taste about a round that meets its criteria, such as how shiny or how loud, goes to the director with the round's stills, named as a doubt in the ticket, below `streamer` agency. The round lands, and the conductor never sends the builder for another round on its own taste, since the round passed over can be the one the director wanted.
- At `streamer` and `autonomous` agency taste is the conductor's, under veto ([Creative Agency](../autonomy/creative-agency.md)): it may send the builder for another round, and keeps the stills of the round it passed over for the director's veto.
- The conductor itself reviews the captures the director is shown, never trusting a file name, and hands a wider second sweep, such as a 3D model's, to a review subagent ([Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).
- A risky story, one that touches the user's data, money, a migration or code that runs alongside other code, gets a verdict from a review subagent that did not build it. The subagent is told to break the change, reruns the proof on the real surface, and returns pass, pass with notes or fail, each finding with its command and its output, which the conductor reruns before the story lands.

## Landing

- A landing runs in one turn, in the order the merge script's last line gives: the merge, the end of the builder's session, then the cleanup script ([Parallel Agents](../tooling/parallel-agents.md#cleanup)).
- A builder's session left live holds its number, so the next builder takes a higher one ([Agent Roles](agent-roles.md#numbers)).
- A landing never waits on the director's look: work that passes its review and its checks lands, and is shown to the director after.
- What the director says on landed work becomes a new round or a polish ticket.
- At the landing of a verified fix to a big issue, one that came back or ran through several assets, the conductor starts its healing in the same turn: a rule or a check where the next builder reads it, and a sweep for the siblings ([Code Review Compounds Into Patterns And Sweeps](../behavior/code-review-compounds-into-patterns-and-sweeps.md)).
- After a landing, the conductor runs the main checks not yet passed on its tree. A docs commit stands on its own checks, so none follow it. What else a landing asks for is in [Parallel Agents](../tooling/parallel-agents.md#landing).

## Related

- [Gamedev Working Cadence](../gamedev/gamedev-working-cadence.md)
- [Work Workflow](work-workflow.md)
