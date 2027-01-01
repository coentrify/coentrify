# User Test Files

Every session with real users gets its own file in `docs/records/user-tests/`, dated and numbered (`<date>-user-test-<n>.md`), in the shape of a playtest file ([Playtest Files](playtest-files.md)): the date, the version with a link to its changelog, the focus, a short summary and the feedback as a flat list.

## Why

A user test records what real users did with a version, and the next version is held against it. Whoever meets the same trouble in the next version learns that telling it was no use.

## How To Apply

- The head names who took part by role, such as two shop employees and one store manager, never by name.
- The tasks the users were given come before the feedback, one per bullet.
- What a user did and what a user said are separate items, since the two often differ.
- The feedback stays in the file until the director has reviewed it: no ticket and no agent brief from it before that review.
- The number, the H1 with the DEV day ([The DEV Day](the-dev-day.md)), a version in progress and the summary follow Playtest Files.

## Before Users Play Again

- Once the director has reviewed the feedback, each item that became work carries its ticket. An item with no ticket, or whose ticket is not done, is open.
- The open items are listed twice: when the next parts of the plan are picked, and when the director calls the release. The list says of each whether users would meet it again.
- What users would meet again is proposed at the first of the two moments for the head of its stage in the plan, while there is time to build it. A low priority given weeks ago is weighed anew.
- What is still open when the release is called is named to the director in that turn. The director decides, and the release never waits by itself ([Work Never Waits For A Release](../tickets-workflow/work-never-waits-for-a-release.md)).
- The release's text names what users told and will still meet, so nobody has to find it a second time ([The Release Pull Request](../tickets-workflow/the-release-pull-request.md#the-text)).
- The page of an outside playtester is read the same way ([Playtest Files](playtest-files.md#outside-playtesters)).

## The Check

- Code reads the newest file, and prints each open item with its ticket and how long that ticket has waited. A file with no items at all fails.

## Related

- [A Suggestion Is A Signal](../behavior/a-suggestion-is-a-signal.md)
- [Playtest Files](playtest-files.md)
- [Changelog Per Version](changelog-per-version.md)
- [Request Log](request-log.md)
