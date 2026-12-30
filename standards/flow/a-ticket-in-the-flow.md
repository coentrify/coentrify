# A Ticket In The Flow

Everything the flow tracks is a ticket, and a ticket can stand under another one. An ask, a part of it and a part of that part have one shape.

## Why

Epics, stories and tickets are three shapes for one thing, and each agent first has to work out which one a piece of work is. An ask can be one ticket deep or six.

## The Fields

| Field | What it says | On which ticket |
| --- | --- | --- |
| `id` | its number for life, by its type ([Work Tracking: Ids](../tickets-workflow/work-tracking.md#ids)) | every one |
| `parent` | the ticket it is a part of | every one but an ask |
| `go` | the log entry it was asked in | the ask |
| `phase` | the phase it serves | the ask |
| `priority` | the director's, where one was given | the ask, or a part that differs |
| `size`, `kind`, `system`, `tags` | how large it is and what it makes ([Ticket Template](../tickets-workflow/ticket-template.md)) | every one |
| `asks` | what the director is asked for | one that ends in the studio |
| `answer` | the log entry of the director's answer | one that was answered |
| `read` | what a fresh reader says it asks ([The Studio: A Fresh Reader](../tickets-workflow/the-studio-a-fresh-reader.md)) | one that asks for a pick or a recording, or holds a Question |
| `from` | the versions its pictures were made from ([A Round Starts From The Newest Version](../tickets-workflow/a-round-starts-from-the-newest-version.md)) | one that shows a picture |
| `aside` | why it cannot go on, while it cannot | the one held up |

- A part takes the go, the phase and the priority of what stands above it.
- What a part waits on beside its own parts stands under Depends On, and can be any ticket.
- The sections are the ones of the [Ticket Template](../tickets-workflow/ticket-template.md), and a small part answers most of them with a dash.

## Under What

- A ticket stands under the one that cannot be finished without it.
- Two that need the same thing: it stands under the first, and the second names it under Depends On ([One Line Per Kind](../tickets-workflow/one-line-per-kind.md)).
- A bug, a debt or feedback on something that has landed is an ask of its own.
- A part that turns out to be needed by nobody is dropped into the archive, and holds nothing up.

## Asking The Director

- `asks: pick` or `record` holds whatever rests on the ticket until the answer.
- `asks: look`, `listen`, `read` or `play` shows what landed, and holds nothing.
- What is shown stands under `### For The Director` in the ticket's Done part. The ticket is the studio's entry, so nothing is written twice.
- A question before the work can start stands under `## Question`, and leaves with its answer.

## At Work

- A builder works in a worktree of its own, on a branch named after its ticket: `feat-12`. The brief has it start with `git branch -m feat-12`.
- That branch is how everybody sees who is at work. The worktree of a builder that is gone is removed, and Next Work then says that the ticket has begun on its branch.
- A batch or a run of one kind takes the branch of the ticket its parts stand under, and a next builder goes on there.

## Related

- [The Flow](the-flow.md)
- [Writing A Ticket](../tickets-workflow/writing-a-ticket.md)
- [The Done Part](../tickets-workflow/the-done-part.md)
