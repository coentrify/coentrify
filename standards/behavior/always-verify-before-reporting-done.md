# Always Verify Before Reporting Done

The verification step always applies. The mechanism varies by what was changed.

## Why

Done means it works, and only the matching check shows that.

## How To Apply

- Pick the verification surface that matches the change: browser preview for UI, e2e run for spec edits, type check for type changes, unit run for logic, lint for style-rule fixes, build for tooling.
- Run the check before declaring done. "I read the diff" never substitutes for "I ran the check" when a check exists.
- A check written for a task is trusted only once it has failed on a fault planted in a scratch copy, such as the code before the fix or a prop moved into the body, since a check that has only passed may test nothing.
- The report names the planted fault and the failure it gave.
- A standing check that moves into another world, such as a bare test scene, is trusted again only once it has failed there ([A Case That Moves Into A Small Scene](../tests/test-design-a-case-loads-what-it-looks-at.md#a-case-that-moves-into-a-small-scene)).
- A check made for a complaint fails on the very capture or state the complaint was about, and passes on one the director accepted.
- A check says how many things it looked at, and one that found nothing to look at fails.
- A sum or an average says how many of its items had a value, and never counts a missing one as zero.
- A count that gets better is read beside the number of things looked at, before and after. A fall in that number is explained before the better count is believed.
- A check is never changed in one step with what it guards, and a limit is never loosened to reach a pass.
- A fix is measured another way than the one that made it, since a wrong measure passes its own fix.
- A check of something missing first shows that everything around the missing thing stands. A first red run is read with one question: what else would make this check fail?
- A list, an inbox or a count is looked at empty and with something in it, since an empty list and a broken one look the same. The something is added while the product runs, the way a user would add it, and the proof names it.
- If no automated check exists for the change, name what is being skipped and why, so the director can decide whether to verify manually.
- Never frame the absence of a browser preview as a reason to skip verification.
- Each claim in a report says how it is known, in one word:
  - checked: a test or a check ran and passed
  - seen: a capture or a run was looked at
  - known: a page or a standard says it
  - argued: reasoned alone, with nothing run or looked at
  - inconclusive: a run that settled nothing, which is never a pass
- A proof run in a stand-in, such as the development build for a packaged app, names each step the real target takes that the stand-in skips, and those steps stay unverified.
- A count, a time or a size in a ticket or a report is read off a run in the same turn. A measure nobody ran is written as a question for the build to measure.
- A claim argued alone is named so, never folded into a line such as "the rest holds up".

## Related

- [Somebody Else Tests The Work](../tickets-workflow/somebody-else-tests-the-work.md)
- [Review Changes Before Reporting Done](review-changes-before-reporting-done.md)
