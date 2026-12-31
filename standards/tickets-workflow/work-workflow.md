# Work Workflow

Every piece of work takes one path: the director's words are logged, turned into tickets and refined until ready, given a go, built from the plan, checked against the Definition of Done, accepted and archived. The director's time goes to the creative side, steering, deciding and testing the product. Everything between the director's words and a landed, provable change is the agents' job. Refinement should feel like play: its chores are automated step by step, by code where code can decide and by an agent's judgment where it cannot.

This policy is strict on purpose. The policy starts as a best guess and tightens itself, as [Tightening](#tightening) says. A ticket's shape is in [Ticket Template](ticket-template.md), its tracking in [Work Tracking](work-tracking.md), the agents' roles in [Agent Roles](agent-roles.md), the main session's in [The Conductor](the-conductor.md), and what changes for a game in [Game Work Workflow](../gamedev/game-work-workflow.md).

## Why

The director is free for judgment, taste and creation.

## Intake

Every message from the director runs through these steps before any work on it starts.

- Log the message first ([Request Log](../records/request-log.md)).
- Split the message into units: one unit is one thing to do, to decide or to remember. Each unit of work goes straight into a ticket, which links its log entry under Source. Nothing sits between the log and the tickets.
- Search the tickets for each unit before filing it. A thing asked for before goes to the ticket it has ([An Ask That Comes Back](an-ask-that-comes-back.md)).
- Classify every unit in the same pass ([Classifying A Unit](#classifying-a-unit)).
- Work out the need behind each unit of work ([The Ask Is Worked Out First](../behavior/the-ask-is-worked-out-first.md)), and turn it into a ticket that meets the Definition of Ready. A unit that needs no explanation becomes a short ticket, its empty sections `` `-` ``. A ticket holds the director's words parsed, never extended ([Docs Hold Only What The Director Decided](../behavior/docs-hold-only-what-the-director-decided.md)). A unit that cannot be made ready yet becomes a ticket all the same, with its question.
- Work the director wants now, however small or urgent, still gets its ticket first, and takes its place in line ([What Is Built Next](what-is-built-next.md)).
- A small item, such as a typo, a line of copy or a fix to one page, is filed as a short ticket into the open story of small items, which one builder holds and lands whole, the director's ask its go. The story takes its place in line, so a small item costs a ticket and a commit, never a builder, a worktree and a landing of its own.
- A new epic gets its phase ([Work Tracking: Phases](work-tracking-phases.md)). Work that does not serve the current phase's goal is filed for its own phase.
- Schedule a ticket where the director named. Without a name: a bug or debt that hurts the current phase's goal goes into an epic of the current phase, and any other waits in its epic in a later phase ([Dev Tiers](../behavior/dev-tiers.md)). Something new while a version stabilizes goes into its epic ([Stabilize Before Adding](stabilize-before-adding.md)). "For later", "after the release" and "feedback for now" land in their epic and phase, built later and never parked. Anything else lands in its epic and phase, a new epic in its phase where none fits, and the report says so. Work for a phase beyond the next one joins the dump in `docs/ideas/` instead ([Processing The Ideas](processing-the-ideas.md)).
- Report: a line per ticket created, its id, its context and a title of a few words ([The Conductor](the-conductor.md#what-it-says)). The agent's own decisions stand in the ticket's Veto section.

### Classifying A Unit

- A feature, a bug, a piece of debt, a piece of docs work, a spike or an epic is work.
- An undecided idea becomes a ticket in its epic, its open point under Question, unless it is a maybe to investigate now ([A Maybe Is A Trigger To Investigate](../behavior/a-maybe-is-a-trigger-to-investigate.md)). An idea for the next phase gets its ticket with the director's words and little more, refined once its phase comes. An idea for a phase beyond the next waits in the dump ([Processing The Ideas](processing-the-ideas.md)).
- A question for the director goes into the ticket it is about, under Question, which puts the ticket on the refine list.
- An answer to an open question goes where [Work Tracking: Open Questions](work-tracking-open-questions.md) says.
- Feedback from someone outside the project waits for the director's review before it becomes work.
- An instruction about how to work goes to the project's docs, or into the project's standards once the director says it holds everywhere.

## Where A Finding Goes

A finding in the current story's own stretch is fixed in the story ([Building A Ticket](building-a-ticket.md#a-ticket-lands-right)). Any other finding in the middle of work is filed by its kind ([Note Issues](../behavior/note-issues.md)). Every ticket follows [Work Tracking](work-tracking.md).

- Technical (smell, suppression, deprecated pattern, missing test, missing tool or process) -> a debt ticket.
- A clear bug, where the build does not do what its feature doc or spec says -> a bug ticket, and nothing new is made inside it ([A Bug Is A Signal](a-bug-is-a-signal.md)).
- A functional doubt, where the intended behavior itself is unclear and no rule, doc or status quo settles it -> a question in the ticket it is about, which the refine list shows ([Work Tracking: Open Questions](work-tracking-open-questions.md)), never a bug ticket and never a fix.
- A functional doc out of date or wrong (feature doc, spec) -> a small fix rides on the current ticket's go as a Veto line. A larger gap is a docs ticket.
- A missing prerequisite -> a ticket of its own, named in the current ticket's Depends On, so the builder takes it first once it has its go ([Backward-Trace Missing Prerequisites](../behavior/backward-trace-missing-prerequisites.md)).
- A sweep -> one debt ticket that lists every instance, or an epic when the sweep is too big for one item ([Sweeps Enumerate Into Tech-Debt First](../behavior/sweeps-enumerate-into-tech-debt-first.md)).
- A draft of an issue for coentrify -> the Done part of the ticket whose change it carries, under Issue For Coentrify, before that ticket lands ([File A Change With Coentrify](../behavior/file-a-change-with-coentrify.md)).
- A ticket filed this way joins the story whose stretch of the product it changes ([Work Tracking: Which Story](work-tracking-which-story.md)).
- A ticket filed this way lands in the phase where it hurts the goal, a later one unless it hurts the current goal now ([Dev Tiers](../behavior/dev-tiers.md)), and stays unscheduled until the director plans it, apart from a ticket the goal with its go needs, and a bug or debt ticket filed into a story with its go ([The Go](#the-go)). The report names the ticket.

## The Go

Everything needs the director's go before it is built: a feature, a bug, docs work, a spike, debt, a rework, and the main session's own small change.

- The go is given at a planning, by id, by a story's id for every ticket in it, or in one word for all that is ready, and the conductor writes its log entry into each ticket's `go` field. A story with its go waits on the planning page until the conductor assigns its builder, which puts it under Being Built.
- An answer to a question on a ticket in flight is its builder's go on. An answer in refinement makes the ticket ready, and its go comes at the planning, unless the ask it was written from carried it.
- A go for a goal covers every ticket the goal needs, those filed later included ([The Work Goes On By Itself](the-work-goes-on-by-itself.md#a-go-for-a-goal)).
- An ask to make or change something carries its go once it is played back, since silence means go ([Align When You Need To Align](../behavior/align-when-you-need-to-align.md#silence-means-go)). The conductor writes the ask's log entry into the `go` field. An idea, a doubt or a question is no ask, and its ticket waits on the planning page.
- Once a ticket has its go, it is built and lands without asking again.
- With `talk` on `stream`, a ticket carries its go from the words it was written from, and stands in line at once ([How The Director Talks: In A Stream](../behavior/how-the-director-talks-in-a-stream.md)).
- A bug or debt ticket filed mid-work into another story that has its go carries that story's go, and the report names it. A feature, docs work or a spike filed that way waits for its own go, unless a goal with its go needs it.
- Automatic healing files a heal ticket that carries its go, and the report names it for a veto ([Work Tracking](work-tracking.md#types)).
- A violation found mid-change is fixed or noted as [Don't Introduce Tech Debt](../behavior/dont-introduce-tech-debt.md) says, and a noted one becomes a debt ticket.
- The end of the path holds the exceptions: a debt ticket, a heal and a story accepted at landing need no verdict ([Acceptance](#acceptance)).

## Definition Of Ready

A ticket is ready to be scheduled and built when every one of these holds. The work goes into getting the ticket right up front: a well-described ticket lands once, a vague one comes back for rounds of tweaks.

- The ticket's name follows [Work Item Names](work-item-names.md).
- Every section in the set of the ticket's type is answered, `` `-` `` for an empty one ([Ticket Template](ticket-template.md#sections-per-type)).
- What the work is and why is clear from the ticket alone, without the chat.
- The ticket's acceptance criteria are written, each one observable ([Writing A Ticket](writing-a-ticket.md#acceptance-criteria)).
- The ticket's premise was checked against the feature doc and the log: a bug that contradicts a fact the feature doc states is a question for the director, and between two dated words the newest wins.
- Nothing is left for an agent to make up: no number, name or look the director has not decided or seen under Veto.
- Every question that decides what gets built is answered.
- The ticket is the smallest piece that gives an actual feature, or one new thing. Anything larger becomes a story of smaller tickets.
- Every new thing or addition the ticket needs has its own ticket ([Making And Using Are Separate Tickets](making-and-using-are-separate-tickets.md)), and the system it rests on stands ([A Few Before Many](../behavior/a-few-before-many.md)).
- The ticket has its tags ([Work Names Its Standards](../behavior/work-names-its-standards.md)).
- The ticket has its size, and a large one was split or says why it cannot be ([A Ticket Has A Size](a-ticket-has-a-size.md)).
- The ticket belongs to the current phase.
- The tickets the ticket waits on are named, each of its own story ([Work Tracking: Stories](work-tracking-stories.md)).

## Building

A ticket with its go is built from the plan and checked against the Definition of Done: both are in [Building A Ticket](building-a-ticket.md), the builder's page.

## Refinement

A refinement makes the current phase's tickets ready, one story from the refine list at a time, its tickets' questions together. Only the current phase is refined: the director's attention goes to what this phase needs, and a later phase refined now is refined again once things change.

- The refine list carries links alone, and the chat points to it without repeating what a ticket holds, except a creative choice with `talk` on `questions`, which the chat asks in full ([How The Director Talks](../behavior/how-the-director-talks.md)). The director works from the ticket, its questions shaped as [Work Tracking: Open Questions](work-tracking-open-questions.md) says.
- A scheme, a mechanic or an idea grown big enough to discuss gets a ticket of its own, so a ticket never carries several at once.
- Answers go where [Work Tracking: Open Questions](work-tracking-open-questions.md) says, and a ticket that passes leaves the refine list by itself.
- Unblock as much as possible: a question goes into a ticket only when its choice is costly to undo or the director's words leave it open. A point whose recommended answer follows from the docs and is cheap to change is decided by the agent and written under Veto, so the ticket stays ready.
- Every Veto line is checked for what it implies: a decision that grows the work or reaches into another feature becomes a question, or a ticket of its own.
- Whatever has to be found out about how things are now is a spike for the scout, so refinement itself stays fast.
- A risk's mitigation is decided in refinement, with the director. A risk's mitigation is never left for the builder.

## Grooming, Planning And Acceptance

The director steers, decides and accepts. The agents groom.

- Grooming runs in the background, without the director's focus: agents write the tickets in the template, check them by code and by judgment, and turn what only the director can decide into one question each.
- The checks come in two layers. Code checks the structure: every section of the type's set present, the id and its prefix, the phase current, the dependencies inside the ticket's own story. An agent checks the rest: the current situation against the product, the entry points from every state the user can arrive in, the criteria functional, single and matching the goal, the ticket against its feature doc, each fact said once, vague words, whether it can be split.
- A ticket held back from the planning page carries its reason in itself, under To Refine or as a workshop mark, so the readiness check keeps it on the refine list.
- A bug that does not reproduce at first is traced, never handed back as a question: every route to the reported state is tried, each seeded scenario, a fresh start after other stored data in the same session, the state a service keeps across a fresh start, and every build the director uses, since builds can write their state at different moments. Only what no run can find goes to the director. A rework gets the same trace as a bug that does not reproduce at first, and its Entry Points open with `The director's route:`, the moment and the scenario the director played, in the director's words.
- The planning page lists every story whose tickets are all ready ([Work Tracking: The Lists](work-tracking-the-lists.md)), links alone, each after its id. The director reads the tickets.
- A planning is a final check: go or no go. A little question can still be settled at a planning. Anything structural or undecided belongs to refinement first.
- The template keeps changing, so a ticket is checked against the latest template the moment it goes on the planning page, never in a sweep. A ticket written before a change keeps its shape until it comes up.
- Once its builder meets the Definition of Done, a ticket is done on its story's branch with its Done part. A story lands on main once every ticket in it is done, in one merge, or in parts ([Landing Parts Of A Story](../git/landing-parts-of-a-story.md)), and reaches the accept list. A heal lands on its own. The director accepts a story, never a ticket of one: on main, by using it through from its page with the Done parts beside it, and never checks out a branch. A story's builder and branch go at its landing, as [Parallel Agents](../tooling/parallel-agents.md#cleanup) says.
- A debt ticket never waits on the accept list: the workspace's own code and tooling cannot be checked by using the product, so a verdict adds a step and no check. Work that changes what the user sees or hears is a feature or a bug by its nature, and is filed as one ([Work Tracking](work-tracking.md#types)). A tool or a page the director uses is a feature, with the director as its user, so it reaches the accept list.
- A story's acceptance follows its phase, as [Acceptance](#acceptance) says.
- The archive of an accepted story follows [Work Tracking](work-tracking.md#the-archive). The director writes findings in the chat as they come, and the conductor sorts them into new tickets, each in the story whose stretch it changes ([Work Tracking: Which Story](work-tracking-which-story.md)). A ticket in the story under review gets `priority: high` and a `rework` field. Once done with findings, the director gives the story's go, which starts the rework with a fresh builder. The story returns to the accept list once it lands, and the cycle repeats until the story is accepted. A landed ticket is never reopened, and nothing in it changes but a link whose page moves and the draft for coentrify once its issue is filed ([Work Tracking](work-tracking.md#the-archive)).
- Work that comes back a second time gets an investigation into why its refinement missed: a spike, or a change to the standards when the cause is the workflow.
- The director's work comes down to three inboxes: the refine, the planning and the accept lists. The inboxes' order runs right to left, finishing before starting: accept what landed, then plan enough work to keep the builders working, and only then refine and brainstorm. A session to braindump or prototype has a normal priority.

## Acceptance

A story is accepted at its landing or by the director's verdict, as its phase says ([Work Workflow: Acceptance](work-workflow-acceptance.md)).

## Spikes, Workshops And Experiments

Finding out or trying something first is fine, and is always named as a spike, a workshop, a proof of concept or an experiment before it starts ([Work Workflow: Spikes, Workshops And Experiments](work-workflow-spikes-workshops-and-experiments.md)).

## Tightening

This policy is a starting point. Every deviation that happens anyway is a gap in the policy, never a one-off: fix the work, then heal the harness the way `healing` says ([Always Make No Mistakes](../behavior/always-make-no-mistakes.md)). A rule that only adds friction and catches nothing is loosened, with the director's yes. A gate the director keeps passing without a remark is loosened per kind ([Judgment Is Handed Over Per Kind](judgment-is-handed-over-per-kind.md)). A Veto line that keeps coming back is a pattern and becomes a rule, so the Veto empties over time. The aim is to automate every step that needs no human, once it runs right by hand.

## Related

- [A Step Waits For What Replaces Its Base](a-step-waits-for-what-replaces-its-base.md)
- [A Short Agreement Is A Go For One Offer](../behavior/a-short-agreement-is-a-go-for-one-offer.md)
- [Work Workflow: Spikes, Workshops And Experiments](work-workflow-spikes-workshops-and-experiments.md)
- [Work Tracking](work-tracking.md)
- [Agent Roles](agent-roles.md)
- [Building A Ticket](building-a-ticket.md)
- [Always Make No Mistakes](../behavior/always-make-no-mistakes.md)
