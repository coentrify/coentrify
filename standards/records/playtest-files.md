# Playtest Files

Every playtest gets its own file in `docs/records/playtests/`, dated and numbered (`<date>-playtest-<n>.md`), listed newest on top in the wiki. A playtest file holds the date and DEV day, the version played with a link to its changelog, the focus, a short summary and the feedback as a flat list, one item per bullet, reworded from the log but never reinterpreted.

## Why

A playtest file records what was felt about a build, and the next build is held against it.

## The File

- The number gives the director and the playtesters a shared name for a session.
- The H1 carries the number and the DEV day, the way the log's does: `# Playtest 46 - DEV day 13`, so the wiki's menu shows it. The head repeats the day (`- Day: DEV day 13`), counted as [The DEV Day](the-dev-day.md) says.
- A playtest on an untagged build names the version in progress.
- The head names the build played, such as the development build or a package, and a finding names the scenario it was played from, when one was loaded.
- The summary is two or three lines naming the themes. The items stay in the list.

## What Counts As A Playtest

- A session playing the build.
- A review of the changelog, its captures or its reels instead of the build: even one line of feedback on a reel gets a file.
- Notes that come in while the director plays a version in progress: the file opens with the first such note of the session and grows with every note after, each committed with its log entry ([A Turn's Records Land Together](../commits/a-turns-records-land-together.md)).

## How To Apply

- Write the file right after the log entry, before anything else is done with the feedback. Never afterward on request.
- Feedback stays feedback: its units go where the project's workflow files new work, such as the intake of [Work Workflow](../tickets-workflow/work-workflow.md), where the director's "feedback for now" or "not for now" means built later in its epic and phase, never held.
- In the tickets workflow, a story's done list marks what the last playtest has not seen: an `Untested` line above the tickets landed since, and a line parting them from the ones played. The last playtest's moment is the first commit of the newest playtest file. A story whose done tickets were all played shows no line ([Work Tracking: Stories](../tickets-workflow/work-tracking-stories.md)).

## Outside Playtesters

- Each outside playtester gets a page listing everything that playtester said by date, so the director sees the whole view at once.
- The director's own sessions keep the numbered files.
- An outside playtester's feedback, even relayed by the director, stays on the playtester's page until the director has reviewed it: no ticket or agent brief from it before that review.
- A workspace doc names every outside playtester for later thanks and indexes the pages.

## Related

- [A Suggestion Is A Signal](../behavior/a-suggestion-is-a-signal.md)
- [Changelog Per Version](changelog-per-version.md)
- [Gamedev Working Cadence](../gamedev/gamedev-working-cadence.md)
- [User Test Files](user-test-files.md)
