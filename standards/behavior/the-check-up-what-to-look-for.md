# The Check-Up: What To Look For

The places where a project loses quality or time without anybody noticing, and how each is found. When a check-up runs and what becomes of a find is in [The Check-Up](the-check-up.md).

## Why

Asked to find what is wrong, an agent reads the newest files and comments on their style. The costly gaps sit in what is missing, and only a question that names them brings them up.

## In What The Work Starts From

This part comes first, since every other find is judged against what the project says it wants.

- Ideas in the dump that were settled long ago, cleared topic by topic ([Clearing The Dump](../tickets-workflow/processing-the-ideas-clearing-the-dump.md)).
- Text about how the work is done on a page that shows the work, such as instructions on a list or an overview. What a standard says already goes, and what none says moves to the workspace docs.
- Pages kept for a view that a script can make from what stands.

## In How Things Were Made

- Kinds with several things and no reference: `kind-check.mjs --list` prints each kind the docs name with what it lacks ([Kind Check](../../tools/specs/kind-check.md)). Kinds nobody named are found by looking through the things themselves.
- Things made twice under two names, such as two materials that are both brass.
- A base every branch rests on that nobody ever looked at ([Take It Apart Down To The Base](take-it-apart-down-to-the-base.md)).
- The weakest of each kind beside the best of it, all on one sheet ([Quality Has A Number](quality-has-a-number.md)).

## In The Tests And Checks

- Cases that never caught anything: the behavior a case guards is broken in a scratch copy, and a case that still passes tests nothing.
- Cases that say the same, and cases that fail on a change that broke nothing ([Test Design: Every Case Earns Its Run](../tests/test-design-every-case-earns-its-run.md)).
- The slowest checks, each held against what it caught. A slow one that catches much is made faster, and is never dropped for its time.
- What matters most to the user and has no case at all.

## In What Got Missed

- Finished work that never landed, work held back and work begun on a branch: `next-work.mjs` prints all three ([Next Work](../../tools/specs/next-work.md)).
- Docs that say something else than the product does, tried on the product.
- Answers of the director's that changed nothing, and choices under veto the director never got to see.
- New rules of the last updates that reach old work, read from the changelog of each version since the last check-up.

## In What Costs Time

- The steps an agent waits on most, such as a build or a hook.
- Pages every session loads that few tasks need, and rules that say the same twice.
- What people or agents still do by hand the same way each time.
- Files, assets and settings nothing uses.

## In The History

- Asks in the log with no ticket, no answer and nothing in the product. Such an ask is shown as a question, since the director may have dropped it.
- A remark that came back three times, whatever words it had.
- The files and the kinds that were redone most, counted by code from the commits and the `rework` field.
- Repairs of repairs: a fix followed within days by another one in the same place.
- What went well at the first try, since the way it was made is worth copying ([The Skill Profile](../tickets-workflow/the-skill-profile.md)).

## Related

- [The Check-Up](the-check-up.md)
- [Feedback Starts A Dive](feedback-starts-a-dive.md)
- [A Bug Is A Signal](../tickets-workflow/a-bug-is-a-signal.md)
