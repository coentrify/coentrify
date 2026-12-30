# A Bug Is A Signal

Working out a bug report delivers two things: the problem in plain words with its cause, and the tickets that follow from it. Nothing new is made inside a bug.

## Why

A fix made in one go hides what it creates. A report of an unfinished corner turns into two new assets inside the bug's ticket, and neither gets a page, the process of its kind or a judge of its own.

## Working It Out

- The report is read for what was seen and where, and the cause is found before any fix ([A Suggestion Is A Signal](../behavior/a-suggestion-is-a-signal.md), [Fix The Root Cause](../behavior/fix-the-root-cause.md)).
- A bug with one plain cause in what already stands gives one ticket, the bug itself, so a small fault stays quick.
- A bug that needs more is cut the way any work is: take away what is wrong, make each new thing, and put the things in place.

## The Cause

A filer who takes a guess for a fact sends the builder after the wrong thing, and nobody sees a change.

- A bug describes the symptom as the user meets it. A cause stands in a line of its own, and says in brackets how it is known, with the words of [Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md): "The total is read before the discount (argued)."
- The word is `checked` where a run showed the cause, and `argued` where nobody ran anything. `seen` never fits a cause, since what is seen is the symptom.
- The builder settles an argued cause before building on it, and corrects the ticket ([Find The Cause Before Tuning](../behavior/find-the-cause-before-tuning.md)).
- The other lines of a ticket carry no such word.
- A hygiene check fails an open bug whose Current Situation gives a cause, by "because", "due to", "caused by" or "since", with no such word in brackets. The failure names the line and the fix: find the cause by a run, or mark the line argued.

## A New Thing

- A new thing a fix needs, such as an asset or a component, gets a ticket of its own kind, with the process and the judge of that kind ([Making And Using Are Separate Tickets](making-and-using-are-separate-tickets.md#what-counts-as-a-new-thing)).
- A builder who finds halfway that a fix needs a new thing stops there and files the ticket.
- A ticket that follows from a bug waits for its go as its own kind does ([Work Workflow](work-workflow.md)).

## Closing

- The bug closes once its follow-ups stand as tickets and the problem is gone or named as open.
- The bug's Done part links each follow-up.

## Related

- [Making And Using Are Separate Tickets](making-and-using-are-separate-tickets.md)
- [The Ask Is Worked Out First](../behavior/the-ask-is-worked-out-first.md)
- [Find The Cause Before Tuning](../behavior/find-the-cause-before-tuning.md)
