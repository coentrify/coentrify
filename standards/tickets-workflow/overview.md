# Overview

The Tickets Workflow standards: the work tracked in tickets.

- [A Bug Is A Signal](a-bug-is-a-signal.md) - a bug delivers its problem and the tickets that follow, and makes nothing new itself
- [A Ticket Has A Size](a-ticket-has-a-size.md) - small, medium or large beside landed tickets, by novelty, complexity, skill and clarity, never in hours, so work far past its normal tries shows early
- [Advanced Release Workflow](advanced-release-workflow.md) - for a live product, stories land on develop, a release branch is accepted, and main holds only what is live
- [Agent Roles](agent-roles.md) - the conductor runs the agents, a builder per story until its landing, a docs agent for sweeps and queues, a scout for spikes, a designer before a build, a tester after it. The number of agents follows token and machine capacity. A brief reads like a page, a section per subject. No agent names in the docs
- [Building A Ticket](building-a-ticket.md) - the builder's page: work comes from the plan only, one ticket in flight. A ticket lands right, solved now, a follow-up only as a split. The Definition of Done: every criterion met and verified, checks green by exit code, proof in the Done part, docs synced, no new debt, own decisions under Veto, a commit of its own
- [Judgment Is Handed Over Per Kind](judgment-is-handed-over-per-kind.md) - every kind starts with the director's verdict, and three right guesses of it let the kind count as done at its landing, under veto, while what is new, known by or costly to undo is always asked
- [Making And Using Are Separate Tickets](making-and-using-are-separate-tickets.md) - a new thing, or an addition to one, such as a component, a character or a service, is made alone by a fresh agent, before the ticket that uses it
- [Making And Using Are Separate Tickets: Adding To A Thing](making-and-using-are-separate-tickets-adding-to-a-thing.md) - an addition goes through the questions the thing went through, in the thing's own language, never a switch for one page
- [Making And Using Are Separate Tickets: One Layer At A Time](making-and-using-are-separate-tickets-one-layer-at-a-time.md) - an ask is taken apart layer by layer down to what stands or a decision, only what needs an open answer waits, and a thing missed mid-build gets a stand-in and a ticket
- [Processing The Ideas](processing-the-ideas.md) - raw ideas wait in a dump in docs/ideas, with a page per category, sorted by phase, and are processed per topic once their phase is next
- [Small Tickets Run As A Relay](small-tickets-run-as-a-relay.md) - large work is split wherever each piece can be checked alone, each hands over to the next at once, and ceremony is paid once per story
- [Somebody Else Tests The Work](somebody-else-tests-the-work.md) - whoever makes something never signs it off: a fresh tester uses it as its user does, from the need and the criteria alone
- [Stabilize Before Adding](stabilize-before-adding.md) - while stabilizing, only bugs and tweaks. New things go later
- [The Builder](the-builder.md) - builds one story in a worktree of its own, ticket by ticket, until its landing, a rework getting a fresh builder
- [The Conductor](the-conductor.md) - the conductor processes every message and builds nothing. The conductor speaks only when the director is needed, in the words of the product. Whatever it surfaces is filed first, and what stands in a ticket is never repeated
- [The Done Part](the-done-part.md) - the builder's Done part: a bullet per thing the user can now do, see or hear, each with proof the director opens or does: a capture, a video, a link or where to try it. Never case ids or a tests line. Then the Veto. A long Done part carries a mark
- [The First Of A Kind Is Shown](the-first-of-a-kind-is-shown.md) - the director sees the design of what is new or matters most before its build, by a designer apart from the builder, and what repeats a kind lands under veto
- [The Model Fits The Ticket](the-model-fits-the-ticket.md) - the first of a kind goes to the strongest model, since agents copy what stands, and what follows a good example to a simpler one
- [The Release Pull Request](the-release-pull-request.md) - what is in a version that goes live, a short summary above its commits, and the director's merge as the gate
- [The Skill Profile](the-skill-profile.md) - what agents do well and badly, a line per kind, and the way it is made: by which model, by a person, found or bought, or always shown to the director
- [The Work Goes On By Itself](the-work-goes-on-by-itself.md) - a go for a goal covers the tickets it needs, a question holds up only what its answer decides, and nobody asks whether to go on
- [Ticket Template](ticket-template.md) - a ticket is one file of sections that each answer one question. The sections each type carries, the front matter fields, the file layout
- [What The Director Sees](what-the-director-sees.md) - a message comes only when there is something to judge, to play or to decide, says that first and fits a phone screen, and progress stands in the wiki
- [Work Item Names](work-item-names.md) - work names show type, topic and direction, in Title Case. A changed behavior is named by its end state, subject first
- [Work Tracking](work-tracking.md) - docs/development: phases and areas over epics over stories over tickets, an id per ticket kept for life, a type that never changes, every list generated from the tickets, archive at the verdict, no status field
- [Work Tracking: Blocked Stories](work-tracking-blocked-stories.md) - a story waits on a story only for code it builds on, named on its Depends On line, and a state it needs is seeded
- [Work Tracking: Open Questions](work-tracking-open-questions.md) - a question lives in its ticket, shaped for the director, and one that blocks a builder goes at once
- [Work Tracking: Phases](work-tracking-phases.md) - a phase is one goal and the phase gate that closes it, an area a category of the product, both one layer above the epic
- [Work Tracking: Refinement](work-tracking-refinement.md) - the refine list checks the Definition of Ready by code, and holds stories alone
- [Work Tracking: Stories](work-tracking-stories.md) - the story is the unit the director refines, gives a go and accepts, one builder's context, and every ticket of the current phase stands in one
- [Work Tracking: The Lists](work-tracking-the-lists.md) - every list but the roadmap is generated from the tickets, and a story stands on exactly one: processing, accept, plan, planning or refine
- [Work Tracking: Which Story](work-tracking-which-story.md) - a ticket joins the story whose stretch of the product it changes, wherever its finding was given
- [Work Workflow](work-workflow.md) - log -> ticket -> grooming -> the director's go -> plan -> Definition of Done -> the director's verdict -> archive. Debt, heals and stories accepted at landing need no verdict. Where a finding goes. Everything needs a go. Strict, self-tightening
- [Work Workflow: Acceptance](work-workflow-acceptance.md) - a story accepted at its landing or by the director's verdict, and what still waits on the accept list
- [Work Workflow: Spikes, Workshops And Experiments](work-workflow-spikes-workshops-and-experiments.md) - a spike, a workshop, a proof of concept or an experiment, each named before it starts, ends in tickets
- [Writing A Ticket](writing-a-ticket.md) - how a ticket is written: say each fact once, a summary that says what should change, a small ticket, acceptance criteria as spec lines
