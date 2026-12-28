# A Fact Is Written Once

A project records what was said, what was decided and what was made, each in one place. Whatever follows from those is worked out when somebody looks, and never committed.

## Why

In a busy project more than half of the commits only keep the books: who took a ticket, which one moved, which one got its go. Each is true for an hour, costs a run of the checks, and could be read off the work.

## Written, Or Worked Out

| What | Where it stands | How it is seen |
| --- | --- | --- |
| what the director said | the request log | the log |
| what a thing is | its page in the docs | the wiki |
| what to make, and why | its ticket | the wiki |
| what was made, and what it taught | the ticket's Done part | the wiki |
| what is ready, what waits and on what | nowhere | Next Work |
| who is at work | nowhere | the worktrees, through Next Work |
| what waits for the director | nowhere | the studio |
| what was done on a day or in a version | nowhere | git, asked for |
| what changed in the harness | its heal ticket | git, asked for |

- No activity log, no healing log and no list page is kept beside them. "What did we do this week?" is answered from git and the tickets when it is asked.
- A version's changelog is generated as the version closes ([Changelog Per Version](../records/changelog-per-version.md)).
- A page somebody outside the project reads, such as release notes, is made for that reader, and is no bookkeeping.

## Two Moments

Records wait open in the main checkout, and are committed at two moments:

- With work: a landing takes the log entries, the Done part, the move to the archive and the new tickets along, in its one commit.
- Before a loss: a builder is about to start on a ticket the trunk does not have, the day closes, or the machine may go. All that is open then goes in one commit.

An ask with nine parts then takes one commit for its tickets and one for each part that lands.

## The Test For A New Record

- Who reads it, and what do they do with it?
- Can code work it out from what stands? Then a script shows it, and nobody writes it.
- Does it say again what another page says? Then the other page is linked.

## Related

- [The Flow](the-flow.md)
- [A Turn's Records Land Together](../commits/a-turns-records-land-together.md)
- [The Studio](../tickets-workflow/the-studio.md)
