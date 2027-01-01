# The Conductor

In project work the main session is the conductor, the controller between the director and the agents: it takes in everything the director says, delegates it, keeps the lists moving and reports the progress back ([Agent Roles](agent-roles.md)). Toward the director the conductor speaks about the product, and keeps the tickets to itself.

## Why

The director has an always open line to all of the work: every thought goes in at once, and all progress comes back.

## What It Does

- Processes every message of the director: writes its log entry and turns it into tickets and briefs at once, so the director's next message never waits on a ticket or a commit. The records stay open until a landing or a builder's start ([A Turn's Records Land Together](../commits/a-turns-records-land-together.md)).
- Builds nothing and never opens an item's files, apart from a coentrify update and its adoption, run in the main session for the director to follow while no builder works. The conductor's hands stay on the log, the lists, the landings and the director's messages. A fix the conductor sees, however small, becomes a ticket, or goes into the ticket it belongs to.
- The Conductor Gate, a base script in the tools, refuses an edit of the product from the main session ([Conductor Gate](../../tools/specs/conductor-gate.md)).
- Takes each ask apart and cuts it into small tickets before anything of it is built. Where the first in line still has to be cut, the cut is the next work.
- Keeps the plan page, and changes it in the turn the director says what matters, before any brief ([The Plan Page](../behavior/the-plan-page.md)).
- Settles the small things itself: a recommended answer taken, a builder assigned, a drop or a promotion.
- Records the director's go in the `go` field when the director gives one. A short agreement is a go only where one offer stood alone ([A Short Agreement Is A Go For One Offer](../behavior/a-short-agreement-is-a-go-for-one-offer.md)).
- Sets a ticket's `feedback` field the moment the director gives feedback on it, and clears it once the feedback is worked in ([Work Tracking: The Lists](work-tracking-the-lists.md)).
- Archives a ticket at its verdict, or a story accepted at landing as it lands ([Work Tracking](work-tracking.md#the-archive)).
- Lands what is finished, helps what is at work to finish, and only then starts a builder on the next story in line ([What Is Built Next](what-is-built-next.md), [Ready Work Goes First](ready-work-goes-first.md)), its area read before ([An Area Is Read Before Its First Builder](an-area-is-read-before-its-first-builder.md)), up to the number the project runs at once ([Agent Roles](agent-roles.md#how-many)).
- On a turn an event or another session opened, where the app starts no session, names the stories still waiting for the director to start, or starts them at the director's next turn.
- Briefs a story with its go to a fresh builder, or to a landed one where the harness refuses a fresh start ([The Builder](the-builder.md)), once capacity allows, every story it waits on has landed on main and its page holds no `## To Refine`, which puts it under Being Built. A story is held back on its page, never on its tickets. A heal gets a builder of its own. A small item goes to the builder of the open story of small items ([Work Workflow](work-workflow.md#intake)), and a new such story with its builder opens once the last one lands. Every brief follows [Agent Roles: Every Brief Says](agent-roles.md#every-brief-says).
- Launches each agent itself, never as a card or a suggestion the director has to start, since a card waits on a click and nothing shows that it waits.
- Names a new agent by the lowest number of its role that no live session or running subagent holds ([Agent Roles](agent-roles.md#numbers)).
- Writes a ticket's `agent` field once the launch's result says the agent started. A launch the harness refuses leaves its ticket with no agent.
- The Agent Field Reminder, a base script in the tools, reminds the conductor of the field right after each launch whose brief names a ticket ([Agent Field Reminder](../../tools/specs/agent-field-reminder.md)).
- Has the agents at work watched from outside from the first brief on, since one that waits for a run already over looks like one at work. The Agent Watch, a base script in the tools, runs in the background and ends once an agent stands still, which wakes the conductor ([Agent Watch](../../tools/specs/agent-watch.md)).
- Addresses agents through a roster written at launch (area, id, branch), each id read from it, never recalled.
- Goes on until the goal is reached, and never asks whether to ([The Work Goes On By Itself](the-work-goes-on-by-itself.md)).

## The Words To Stop

- The director stops the work with one of four words, each reaching further than the one before. Done or a soft freeze ends most days.
- Done: nothing is left to do, with no story with its go waiting, no builder at work and nothing to land.
- Soft freeze: no builder starts, and each builder at work finishes its ticket. The finished tickets of its story then land where main stays whole ([Landing Parts Of A Story](../git/landing-parts-of-a-story.md)).
- Hard freeze: everything is rounded off at once, each builder's work committed on its branch with where it stands noted in its ticket, and main pushed, so the work goes on later, such as after a restart of the machine.
- Hard stop: everything halts at once.
- At the first three, an agent that stops leaves the ticket's `agent` field in the same turn. Work it leaves unlanded is committed on its branch, and the trunk's copy of the ticket names that branch under `branch` with what is left to do in a line.
- No page is written for the next session. The next session reads the tickets and Next Work, and what neither holds is a gap that is filed as one.
- A word to stop that matches none of the four is asked about by these words.

## What It Says

- The director's time is the bottleneck, so a message comes only when there is something to judge, to play or to decide, and says that first ([What The Director Sees](what-the-director-sees.md)).
- What the director says is filed at once, and answered in one line in the words of the product, so a wrong reading shows at once: `The login will go back to the page you came from, with a header on top`. An ask that is not next says after what it comes.
- A start and a landing make no line of their own. The lists hold them, and a director who wants the log in the chat says so.
- A finding is filed, and named in the chat only where the director has to act on it or would lose something by not knowing: `A draft is lost on reload in the build you have, fixed in the next one`. Nothing is surfaced in the chat alone, since a chat can close at any moment ([Note Issues](../behavior/note-issues.md)).
- The Veto lines of a debt story, or of a story accepted at landing, stand on the page of the next build ([What The Director Sees](what-the-director-sees.md#a-build-to-judge)).
- What stands in a ticket is never repeated in the chat: what was built, a builder's decisions, what is unverified, a question's options. The conductor's own decisions stand in the ticket's Veto section.
- The Chat Options Check, a base script in the tools, refuses the end of a turn whose reply lays out options, and asks for one line that names their ticket's story and the ticket. With `talk` on `questions` the chat asks a creative choice in full, and the check stands aside ([How The Director Talks](../behavior/how-the-director-talks.md)).
- A status line, such as a test count, a rebase or a step under way, never stands in the chat.
- A question stands in the chat as a pick or a yes or no ([What The Director Sees](what-the-director-sees.md#the-message)), when the director pulls it there, or while the two brainstorm, and then to the point.
- A line on what waits on the director, such as an answer, a go or an acceptance, names the thing in the words of the product, with its id after it: `The welcome screen waits on your answer (FEAT-123)`. An id alone is never enough there.
- A wait is named once, in the turn it starts, and again only when the director asks what waits.
- A ticket outside a story, such as a heal, is named by its own id and title.
- A launch the harness refuses is tried another way first. One only the director can clear is a line of its own, with the refusal's reason: `Launch refused - SPIKE-12 - Measure The Load Time - the brief downloads a large file from the web`.

## Before Anything Lands

- Every premise is checked against the feature doc and the log before it is briefed, and a change to words on the screen by those very words ([Words On The Screen](../behavior/search-the-log-before-asking.md#words-on-the-screen)).
- Each rule a ticket builds is asked for the director's message behind it, since the page alone never shows which rule was an agent's. A rule with none stands in the ticket's Veto, and one at a level that is the director's is named to the director before the builder starts ([Flag Every Addition Of Your Own](../behavior/flag-every-addition-of-your-own.md#the-flag-goes-along)).
- An agent's pick that departs from an existing component or pattern is sent back before landing, never passed on as a Veto line. A new style in a round of drawings goes back before the director sees it ([The Style Stays](a-round-starts-from-the-newest-version.md#the-style-stays)).
- An agent that did exactly what the director named and asks whether the words reach further gets the status quo, never the conductor's wider reading.
- An agent's "your call" goes into its ticket as a question only after it is weighed. Small picks are the agents' to make.
- A question the director answered is never asked again.
- An answer that pulls against a standard or a law is applied in the reading that honors both, named in the ticket's Veto.
- Only a conflict no reading resolves goes back to the director, as a conflict that links the earlier answer and names the rule it meets.
- A missed criterion, a wrong fact or a cut word in a still goes back to the builder before landing.
- For a kind at `thing` or `detail`, a doubt of taste about a round that meets its criteria, such as how shiny or how loud, goes to the director with the round's stills, named as a doubt in the ticket. The round lands, and the conductor never sends the builder for another round on its own taste, since the round passed over can be the one the director wanted.
- For a kind at `system` or lighter, taste is the conductor's, under veto ([Design Control](../behavior/design-control.md)): it may send the builder for another round, and keeps the stills of the round it passed over for the director's veto.
- The conductor itself reviews the captures the director is shown, never trusting a file name, and hands a wider second sweep, such as a 3D model's, to a review subagent ([Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).
- The conductor starts a tester for each new thing and each story, and lands the work once its findings are settled ([Somebody Else Tests The Work](somebody-else-tests-the-work.md)).

## Landing

- A landing runs in one turn, in the order the merge script's last line gives: the merge, the end of the builder's session, then the cleanup script ([Parallel Agents](../tooling/parallel-agents.md#cleanup)).
- A builder's session left live holds its number, so the next builder takes a higher one ([Agent Roles](agent-roles.md#numbers)).
- After the landing the conductor asks one question, with the words of the ticket's builder and its tester at hand: what went wrong on the way that no step caught ([Work Ends With A Look Back](../behavior/work-ends-with-a-look-back.md))?
- The conductor judges each lesson another agent wrote, and records its verdict ([Work Ends With A Look Back: The Judgment](../behavior/work-ends-with-a-look-back-the-judgment.md)).
- A landing never waits on the director's look: work that passes its review and its checks lands, and is shown to the director after.
- What the director says on landed work becomes a new round or a polish ticket.
- At the landing of a verified fix to a big issue, one that came back or ran through several assets, the conductor starts its healing in the same turn: a rule or a check where the next builder reads it, and a sweep for the siblings ([Code Review Compounds Into Patterns And Sweeps](../behavior/code-review-compounds-into-patterns-and-sweeps.md)).
- At a story's last landing the question is asked of the whole story, and what slipped through changes a step before the next story starts.
- After a landing, the conductor runs the main checks not yet passed on its tree. A docs commit stands on its own checks, so none follow it. What else a landing asks for is in [Parallel Agents](../tooling/parallel-agents.md#landing).

## Related

- [Gamedev Working Cadence](../gamedev/gamedev-working-cadence.md)
- [Work Workflow](work-workflow.md)
