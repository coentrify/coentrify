# The Done Part

The builder writes the Done part into a ticket in its landing commit: a bulleted list of what was functionally achieved, short and fast to read. The rest of the ticket is in [Writing A Ticket](writing-a-ticket.md).

## Why

The director can tell quickly whether the work is really done.

## How To Apply

- The Done part is the ticket's last section, after Source, so the word counts before it and of it each read their own text. A hygiene check fails a ticket with a `##` section after `## Done`, and its failure names this standard and the fix: move the Done part whole to the end, after Source. A page archived before the check stays as written, listed for the check to leave ([Work Tracking](work-tracking.md#the-archive)).
- The sections before Done, Solution and the planning `## Veto` included, hold what was planned before the build. What the build did stands in the Done part: its proof under `### Proof`, and a builder's picks under its `### Veto`, never in the planning `## Veto`, which holds the decisions of refinement.
- The landing script refuses a branch whose ticket has no Done part with a Proof ([Landing](../../tools/specs/landing.md)).
- Proof holds a bullet per thing the user can now do, see or hear, a few words each, with its proof beside it.
- A proof is something the director opens or does: a capture, a video, a link to a page changed, or where to try it and the scenario that starts it. Words about tests or spec cases are never proof. "Search added to the user list", linked, is a whole bullet.
- A change in how something looks or moves always shows a capture: a still of how it looks now for a change in what is seen, a video where it moves, on the rung [The Proof Ladder](../reporting/the-proof-ladder.md) names. A capture is where the director looks closest.
- A before is shown only where the director or the ticket asks for one. The builder takes it all the same, for its own comparison ([Review Every Capture: Close-Ups And References](../behavior/review-every-capture-close-ups-and-references.md#a-reference)).
- Each capture is framed so the thing the change is about fills the view. A far or small thing gets a close view at a long lens beside the view from where the player stands.
- A capture is embedded where it is shown, in the Done part or on a page whose section the proof links, by its path from the wiki's source root ([Work Tracking](work-tracking.md#ids)). A bare link to an image file is no proof: the built wiki carries only an image a page embeds. A clip of a motion change is embedded from the local wiki's clips folder ([Captures And Reels](../gamedev/captures-and-reels.md#clips)).
- No spec case ids, no tests line, no checks and no parts list: those go in the builder's report and the commits. A hygiene check fails a Done part holding a spec case id.
- A Done part names no commit hash. A landing squashes its branch's commits into one, so a hash named on the branch is left behind, and `git log --grep <id>` finds the landing ([Commits](../commits/commits.md#ticket-scope)).
- A hygiene check reads each token of 7 to 40 hex digits a commit adds to a Done part, with a letter and a digit among them and outside a path, a file name or a color, and fails it. The check reads against the page the last commit holds, at its old path for a page moved into the archive, so an archived Done part's older hashes stay.
- The check's failure names The Done Part, the ticket's id for `git log --grep`, and the fix: drop the hash.
- Past about 100 words, `### Learned` left out of the count, a Done part counts as long. A Done part kept long carries `long-done: true`, which a hygiene check requires, so its length is always a choice. A long Done part never loses an important point.
- The check's failure names this standard, and says to trim the fluff, the repetition and the fuzzy wording, to mark the Done part `long-done: true` where every point is needed, and never to cut a point, its meaning or its intent ([Prose Style](../behavior/prose-style.md#length)).
- Veto: each choice the build made that the ticket did not and the director could want undone, in a few words. A departure meets a criterion in full by another way, and is a Veto line. Placement, wording that follows the page and bookkeeping are no decisions.
- An unmet criterion is no departure. Before the Done part is written, each criterion is held against what was done, and the conductor makes a call on every unmet one. Each call reaches the director with one push back ([Honest Assessments](../behavior/general-working-rules.md#honest-assessments)), for the director to keep or veto.
- What the director asked is a criterion, written in the ticket or not. Doing part of what the director asked, such as keeping some of what was asked removed, is an unmet criterion, and no choice of the build. The whole ask is built, and a reason to keep a part reaches the director as one push back. A go on a ticket makes none of its criteria the director's ask.
- An unmet criterion the director asked for keeps the ticket open until the director answers. A Veto line then records the director's call.
- An unmet criterion that a standard, a check or the conductor set is the conductor's call, weighed against the standards as they stand. A Veto line records the call and its reason, the conductor's report names it for the director's veto, and the ticket lands on it.
- `### For The Director` names what the director must still see or hear before the work counts, such as an approval asked for or a sound unheard, and keeps a story accepted at landing on the accept list until then ([Work Workflow: Acceptance](work-workflow-acceptance.md)).
- `### Mended Bugs` stands only where the change removed a line that names a mended bug, a line per bug with what became of it ([Building A Ticket](building-a-ticket.md#definition-of-done)).
- `### Cleared Ideas` stands only where the change took ideas off the dump, a row per part with the words of the page that holds it ([Processing The Ideas: The Rows](processing-the-ideas-the-rows.md)).
- A ticket whose change holds beyond the project carries its draft for coentrify under `### Issue For Coentrify` ([File A Change With Coentrify](../behavior/file-a-change-with-coentrify.md)).
- Code details stay in the commit messages.
- A spike's Proof holds its findings, a line per criterion with how it was checked.
- A rework's Proof holds a Try it line per route of its Entry Points, the director's route first. A hygiene check fails a rework without the route or its lines.
- A Done part holds no lesson, since the look back comes after the landing ([Work Ends With A Look Back](../behavior/work-ends-with-a-look-back.md)). A lesson that stands in a ticket already takes its verdict there, on an archived page as well ([Work Tracking](work-tracking.md#the-archive)).
- A rework's Done part holds `### Learned`: each rule the round's points became, with its page, or why a point stays on its ticket, such as a point for its asset alone, a choice the director made, or a mistake no rule is worth ([Always Make No Mistakes](../behavior/always-make-no-mistakes-a-rule-or-a-check.md#the-cost-of-a-rule)). A hygiene check fails a rework without `### Learned`.
- Commits are never listed in a ticket: every commit made for it takes its id as the scope ([Commits](../commits/commits.md#ticket-scope)), so `git log --grep FEAT-214` finds them, and a ticket built in a story is found by its story's id.

## Related

- [Building A Ticket](building-a-ticket.md)
- [Processing The Ideas: The Rows](processing-the-ideas-the-rows.md)
