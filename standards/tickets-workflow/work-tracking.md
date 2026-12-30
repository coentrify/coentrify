# Work Tracking

A project tracks its work in its own docs, next to the code: a ticket per piece of work, stories and epics grouping tickets, phases grouping epics, lists generated from the tickets, and an archive of what is done. Tickets are data. The lists are views of the tickets.

## Why

Tracked next to the code, the work stays up to date with it.

## The Folder

```
docs/development/
  roadmap.md        (by hand)
  plan.md           (by hand, what goes now and what does not start)
  being-built.md    (list generated)
  refine.md         (list generated, the director's inbox)
  planning.md       (list generated, the director's inbox)
  accept.md         (list generated, the director's inbox)
  processing.md     (list generated)
  phases/<slug>.md
  areas/<slug>.md
  epics/<id>-<slug>.md
  stories/<id>-<slug>.md
  features/<id>-<slug>.md
  bugs/<id>-<slug>.md
  debt/<id>-<slug>.md
  healing/<id>-<slug>.md
  docs/<id>-<slug>.md
  spikes/<id>-<slug>.md
  archive/<type>/<id>-<slug>.md
```

## Types

A ticket's type is its folder, and the archive keeps the same folders. No front matter field repeats the type.

- Feature, in `features`, prefix `FEAT`: what the user gains.
- Bug, in `bugs`, prefix `BUG`: what goes wrong for the user. User-facing only: what a real user never hits is debt. A bug describes the symptom as the user meets it, a cause it names says how it is known ([A Bug Is A Signal](a-bug-is-a-signal.md#the-cause)), and the bug links its feature doc and spec case.
- Debt, in `debt`, prefix `DEBT`: the workspace's own code and tooling, its test gaps and its structure. A debt ticket holds what is broken, what success looks like, and its Solution: the strategy at the ticket's focus level, worked out before the build so the easy way out is ruled out. A debt ticket never names the classes and files.
- Heal, in `healing`, prefix `HEAL`: a change to the harness, to a standard, a check or a tool, that healing makes ([Always Make No Mistakes](../behavior/always-make-no-mistakes.md)) or that a coentrify update brings. A heal has a debt ticket's sections, and lands archived like one. With `healing` automatic, a heal's go comes with it, and the turn that files the heal launches its healer, named in its `agent` field once the launch has started, so the heal stands under Being Built until it lands, which a hygiene check holds. The check's failure names the fix: launch the healer in the turn that files the heal, write the agent once the launch has started, and report a refused launch with the heal's id and the reason, then launch again. With `update` automatic, an update's go comes with it the same way. Under `review`, the director's go on the change is the ticket's go.
- Docs, in `docs`, prefix `DOCS`: the work on the docs and the work tracking. The wiki's own tooling is code, so Debt.
- Spike, in `spikes`, prefix `SPIKE`: finding out how something is now, worked by the scout ([Agent Roles](agent-roles.md)).
- Epic, in `epics`, prefix `EPIC`: a ticket that groups others under one outcome. An epic's file holds its `phase` field, a `## Goal` section of one short line and a Source, no summary and no acceptance criteria since its tickets hold their own. Which tickets belong to an epic lives only in each ticket's `epic` field, and the wiki lists them.

A ticket's type never changes. Work that turns out to be of another type is a new ticket with an id of its own, and the old ticket is dropped: at once when the director never saw or refined it, otherwise with the director's yes. A new type applies to tickets filed from then on. An existing ticket keeps its type. A product layer may add types of its own, a game's in [Game Work Workflow](../gamedev/game-work-workflow.md).

## Ids

Every ticket, every story and every epic carries an id of its own, kept for life, so the director gives a go or a verdict by the id alone.

- The id stands in the front matter, `id: FEAT-214`, and the wiki shows it right below the title. The file's name leads with the id in lowercase, `feat-214-upload-retries.md`, so a glob finds a ticket by its id.
- An id's prefix says the type. The number counts per prefix, so FEAT-1 and BUG-1 both stand. A new ticket takes one past the highest of its prefix, the archive's included.
- An id never changes: archiving keeps it, and a list's position never stands for it.
- Every list line starts with its ticket's id, and the director names a ticket by its id: `FEAT-214 go`, `FEAT-214 accepted`.
- A link never depends on where a file lives, so archiving is a `git mv` and nothing else: a ticket, a story or an epic is linked through its id, `[DEBT-81](/tickets/DEBT-81)`, which the wiki resolves wherever the file is, and any other page from the wiki's root, `/records/log/2026-10-25#1257`.
- An image embeds by its path from the wiki's source root, which can differ from the root a page link takes, such as `/docs/features/x.png` where the wiki builds from the repository.
- The wiki and the hygiene check share one list of the id folders, the archive's included.
- A hygiene check fails two pages sharing an id, a prefix that does not match the page's folder, a file name that does not lead with its id, a link to a page with an id by its file path, and a relative link on such a page. The check also fails an embedded image on such a page whose path the wiki's build cannot resolve, a relative one included, with a message that names the path that builds.

## The Ticket

A ticket is one file in its type's folder. A ticket's sections and front matter are in [Ticket Template](ticket-template.md), how it is written and its criteria in [Writing A Ticket](writing-a-ticket.md), and its Done part in [The Done Part](the-done-part.md).

## The Parts

- [Work Tracking: Phases](work-tracking-phases.md) - the phases and the areas, one layer above the epic
- [Work Tracking: Stories](work-tracking-stories.md) - the story, the unit the director refines, gives a go and accepts
- [Work Tracking: The Lists](work-tracking-the-lists.md) - the lists generated from the tickets, a story on exactly one
- [Work Tracking: Refinement](work-tracking-refinement.md) - the refine list and the open questions

## The Archive

- A ticket is archived at the director's verdict on it or on its story, a debt or heal ticket and a ticket of a story accepted at landing at its landing ([Work Workflow: Acceptance](work-workflow-acceptance.md)): a `git mv` to `archive/<type>/`, which is the verdict's whole bookkeeping, since every list follows by itself.
- A hygiene check fails a ticket with its Done part that stands open in a story accepted at landing with no `### For The Director`. The check's failure names this page and the fix: a `git mv` to `archive/<type>/` in the ticket's own landing commit.
- A version's changelog lists the tickets that landed in it, generated ([Changelog Per Version](../records/changelog-per-version.md)).
- A story page is archived with its last ticket, at its verdict, or a debt story's or a story's accepted at landing at its last landing, to `archive/stories/`.
- A story that takes a new ticket after it was archived moves out of `archive/stories/` with the filing, since a story with an open ticket is open.
- A hygiene check fails an open ticket whose story stands in the archive, by id or by slug, and its failure names this page and the fix: a `git mv` of the story back to `stories/`.
- A dropped ticket is archived at once, and a workshop's ticket once its outcome is ready tickets, so no id is used twice. An epic is archived with its last ticket.
- An epic of a phase that accepts at landing stays open until its phase's `Passed:` line is written, since its area takes its shape round by round, and is archived then if it holds no open ticket ([Work Tracking: Phases](work-tracking-phases.md)). A hygiene check fails an epic with no open ticket that stands open past its phase's `Passed:` line.
- Archived tickets are never edited again, apart from the three small changes named here. More work on an archived ticket's topic, a rework included, is a new ticket.
- A link in the archive, or in a landed ticket outside the archive, is repointed when the page or the heading it names moves or is renamed, since a dead link fails the wiki's build or the anchor check.
- An archived page or a landed ticket takes three changes: a repointed link's address, the draft for coentrify, which its filed issue's link replaces ([File A Change With Coentrify](../behavior/file-a-change-with-coentrify.md)), and an open lesson under `### Learned`, which takes its verdict, its writer's correction and the issue on its Filed line through the Lesson script ([The Done Part](the-done-part.md)).
- A commit check that guards the archive passes the lesson's three changes alone: an open lesson's `Judged: open` line that takes a verdict by a name other than the writer's, an open lesson its writer wrote again whole, and a Filed line that takes its issue or a `no:`. A new lesson, a writer's own verdict and a changed verdict refuse.
- A check set up after pages were archived holds every ticket from its landing on. Each page archived before the check that the check would fail stays as written, listed by its id in a file the check reads, and the check never asks for a change to it.
- The project lists those pages when it sets the check up.

## Related

- [Work Workflow](work-workflow.md)
- [Work Item Names](work-item-names.md)
- [Commits](../commits/commits.md)
- [Don't Introduce Tech Debt](../behavior/dont-introduce-tech-debt.md)
- [Plans Vs Persistent Files](../simple-workflow/plans-vs-persistent-files.md)
- [Docs State Knowledge](../docs/docs-state-knowledge.md)
