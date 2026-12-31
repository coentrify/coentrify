# Request Log

Keep a raw, dated log of everything the director says in `docs/records/log/<date>.md`: requests, feedback, questions, asides and go-aheads alike, written before any of it goes where the project's workflow files new work, such as the intake of [Work Workflow](../tickets-workflow/work-workflow.md). Minimal cleanup only: spelling, careful rewording, prose into a flat list. The essence stays. The wiki lists the log newest first as the Request Log.

## Why

Every doc and ticket can be checked against the words that produced it.

## The File

- The H1 is the date with its DEV day: `2026-09-14 - DEV day 6` ([The DEV Day](the-dev-day.md)).
- One `##` per minute, titled with its time, so each minute has one anchor: a second message in the same minute goes under that minute's entry. The heading and the page are written by Log Append, a base script in the tools, never typed: typed headings run ahead of the clock, and a page picked by hand past midnight lands on the wrong day.
- The days before the agent are reconstructed from the commit history as entries of their own, so the log starts at the project's first day.

## How To Apply

- Write the entry first, in the same turn, then file the work at once.
- A message that lands mid-turn is logged like any other message, with its own time, before the work goes on.
- The Logged Message Check, a base script in the tools, holds the rule as a stop hook: it refuses the end of a turn once while the director's latest message has no entry at its minute or later.
- Each entry ends with what the message taught, on a line that opens with `Lesson:` ([The Signal](../behavior/work-ends-with-a-look-back-the-signal.md#the-lesson-line)). The Logged Message Check holds that line too.
- A question the director asks is logged too, since the answer shapes the project.
- A secret in a message is left out ([Keep Secrets Away From Agents](../security/keep-secrets-away-from-agents.md)).
- A link to an entry, and a ticket's `go` and `feedback`, is written from the entry's heading read back, never from memory. The Anchor Check, a base script in the tools, holds the rule.
- Past entries only get typo fixes.
- New understanding gets a new entry.
- On the flow the entry is committed by itself at once, and what became of it after ([A Fact Is Written Once](../flow/a-fact-is-written-once.md#three-commits)).
- Elsewhere a log entry is committed once, with the other open records, in the same commit as what was parsed from it, never ahead of a brief or a reply ([A Turn's Records Land Together](../commits/a-turns-records-land-together.md)).
- A brief and a ticket cite an entry while it is still open. The Anchor Check of an agent in a worktree reads the main checkout's log too, so the link passes ([Anchor Check](../../tools/specs/anchor-check.md)).
- The raw chat transcripts stay where the tool keeps them, on disk and uncommitted. The log is the curated record. The project's upkeep holds the raw transcripts against the log and the docs, looking for interpretation errors ([Upkeep Has Its Moment](../behavior/upkeep-has-its-moment.md)).

## Related

- [Docs Hold Only What The Director Decided](../behavior/docs-hold-only-what-the-director-decided.md)
- [Activity Log](activity-log.md)
- [Playtest Files](playtest-files.md)
- [The DEV Day](the-dev-day.md)
- [A Turn's Records Land Together](../commits/a-turns-records-land-together.md)
