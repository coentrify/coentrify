# Building A Ticket

The builder's page: how a ticket with its go is built, and when it counts as done. The path around a ticket is in [Work Workflow](work-workflow.md).

## Why

The director can trust a ticket that is called done.

## Building

- Work comes from the plan only: its tickets with a go, never one marked `new` ([The Plan Page](../behavior/the-plan-page.md)). The Ready Work Gate, a base script in the tools, refuses the start of a builder whose launch names no such ticket. Every commit traces to a planned story's ticket, whose id is its scope ([Commits](../commits/commits.md#ticket-scope)). Something found mid-work that is not on the plan becomes a ticket first ([Note Issues](../behavior/note-issues.md)), apart from a finding in the story's own stretch, which the story fixes ([A Ticket Lands Right](#a-ticket-lands-right)).
- One ticket in flight per agent: the next in its story's order ([Work Tracking: Stories](work-tracking-stories.md)).
- Every word and number a change shows, configuration data included, is weighed along the ticket's entry points by what it means to the user at that moment ([Walk The User's Journey](../ui/walk-the-users-journey.md)). A text the user reads speaks the product's own words, never the workspace's internal terms.
- The standards the ticket's tags name are read before its first edit ([Work Names Its Standards](../behavior/work-names-its-standards.md)).
- A feature runs the feature workflow inside its ticket ([Feature Workflow](../behavior/feature-workflow.md)).
- Per ticket, only what the change affects runs: the checks the pick names for its files, the same a landing runs ([Test Design: Run What A Change Reaches](../tests/test-design-run-what-a-change-reaches.md#the-pick)), and the reels and captures that cross it. Nothing plays them again at the story's end or the version's close ([Test Design: The Pyramid](../tests/test-design-the-pyramid.md#what-plays)). Runs keep to [Playwright Parallel Runs](../tooling/playwright-parallel-runs.md).
- Easy-to-change choices are made and written under the Done part's Veto ([The Done Part](the-done-part.md)).
- Only costly-to-undo choices wait, as a question in their ticket.

## A Ticket Lands Right

- A ticket leaves the codebase no worse: no new risk, debt or bad code, and no lower quality or value.
- Whatever a ticket's own work needs to be right is done in it, taking the time it takes: a design risk mitigated by design belongs in the ticket, and so does a small, relevant fix.
- A bug, debt or doc gap the story's own work brings up in its stretch is fixed in the story before it lands, the story's go covering the fix ([Don't Introduce Tech Debt](../behavior/dont-introduce-tech-debt.md)).
- A case the story breaks, a page it leaves behind and a check it leaves red are the story's own, wherever they show.
- A finding outside the story's stretch is filed by its kind ([Where A Finding Goes](work-workflow.md#where-a-finding-goes)).
- The landing refuses a story whose branch adds a ticket filed into the story itself and leaves it without a Done part ([Landing](../../tools/specs/landing.md#merge)).
- The right solution is solved now, never pushed out as a follow-up. A follow-up ticket exists only when the work outgrows one ticket, which is a split, named under Veto when the build finds it.

## Definition Of Done

A ticket is done only when every one of these holds. Until then the ticket stays open.

- Every acceptance criterion is met and verified, and the spec covers each one. A new thing has passed its tester, and a story has before its last landing ([Somebody Else Tests The Work](somebody-else-tests-the-work.md)). An unmet one holds the call [The Done Part](the-done-part.md) asks for.
- The cases that touch the change, hygiene, types and the development build are green, each by its own exit code ([Gate Commits On Exit Codes](../commits/gate-commits-on-exit-codes.md)).
- A whole-product check too slow for every landing, such as one that opens a save in the packaged app, passed on the branch's last commit when the change touches a path it guards ([Landing](../../tools/specs/landing.md#main-checks)).
- A gate's refusal is read before a long run plays again, by a builder's own script too ([Ready Work Goes First](ready-work-goes-first.md#a-refusal-is-read)).
- A bug's test reproduces the director's steps with real input and was seen failing before the fix ([A Bug's Test Reproduces With Real Input](../tests/a-bugs-test-reproduces-with-real-input.md)).
- A change that removes a line naming a mended bug, such as a comment in the code or a case, says under `### Mended Bugs` in the Done part what became of that bug: held by another check, gone with the thing that had it, or back, with a new bug that holds it. The [Mended Bugs Check](../../tools/specs/mended-bugs-check.md), a base script in the tools, lists those bugs and refuses one with no word.
- Every new case is named in the builder's report with the fault that it alone turns red on ([Test Design: Every Case Earns Its Run](../tests/test-design-every-case-earns-its-run.md#before-a-case-is-written)).
- Every case runs once. The builder reads each new or changed story or case for its race sources: a fixed wait, a timed read of an animation or a transition, a wait for frames, a random number left free, real time in place of the page's or the fake clock, and state shared between cases. The builder's report and the landing commit name each one found and how it is held still, never the Done part ([The Done Part](the-done-part.md)), and the project's hygiene suite refuses those code can find ([Steady Cases Check](../../tools/specs/steady-cases-check.md)).
- Every spec line the ticket touches has its case, and every case its line ([The Gap Analysis Of Docs, Specs And Cases](../tests/the-gap-analysis-of-docs-specs-and-cases.md)).
- A new hygiene check lands with its implementation, and its builder's report shows the run that failed before the change.
- The Done part holds proof the director can open and verify ([The Done Part](the-done-part.md), [Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).
- Visual work meets its Visual Quality points and the project's visual checklist, and has had its cold look ([A Cold Look Judges The Result](../behavior/a-cold-look-judges-the-result.md)).
- The docs are synced: the feature doc, the spec, and every reference to a changed name ([Sync The Docs After Every Change](../behavior/sync-the-docs-after-every-change.md)). A change is worked into its page, which stays in shape as a whole ([Docs Are Hierarchical, Explicit And Short](../docs/docs-are-hierarchical-explicit-and-short.md#a-page)).
- The open tickets are synced too, since the next builder takes its facts from them. The builder searches them for the behavior the change altered, and corrects each Current Situation that still tells the old one, in the same landing. A criterion or a Solution that no longer fits goes to the conductor, and so does a ticket another agent is building.
- No new tech debt: what the change made unused or duplicated is cleaned in the same commit.
- The agent's own decisions stand under the Done part's Veto ([Flag Every Addition Of Your Own](../behavior/flag-every-addition-of-your-own.md)).
- The change is committed on the story's branch, and reaches main in the branch's one landing commit ([Verify Staging Before Committing](../commits/verify-staging-before-committing.md), [Parallel Agents](../tooling/parallel-agents.md#landing)).
- Captures and archive moves are never batched for later. The version's changelog lists the ticket by itself ([Changelog Per Version](../records/changelog-per-version.md)).
- A debt ticket is archived in its landing commit, and so is a ticket of a story accepted at landing with no `### For The Director` in its story, its story's page with its last one. A hygiene check fails such a ticket left open ([Work Tracking](work-tracking.md#the-archive)).

## Related

- [Work Workflow](work-workflow.md)
- [The Done Part](the-done-part.md)
- [Work Tracking](work-tracking.md)
- [Gate Commits On Exit Codes](../commits/gate-commits-on-exit-codes.md)
- [The Gap Analysis Of Docs, Specs And Cases](../tests/the-gap-analysis-of-docs-specs-and-cases.md)
