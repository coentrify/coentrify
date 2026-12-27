# VitePress Wiki: Development

The sidebar of a wiki on the tickets workflow shows development by epic, story and ticket, never by type. The rest of the sidebar mirrors the folders ([VitePress Wiki](vitepress-wiki.md)).

## Why

A hundred features in one flat list tell nobody what a ticket is for. Each ticket already names its epic and its story, so the hierarchy only has to be shown.

## The Tree

- Development shows five things: the roadmap, the phases, the lists, the open work and the archive.
- The open work goes from an epic to its stories to their tickets, each group with the count of its open tickets.
- A ticket whose story is archived stands right under its epic.
- A ticket with no open epic stands in a last group of its own.
- The files stay in a folder per type, so an id still finds its file and archiving stays a move.

## The Check

- Every open page with an id stands in the tree exactly once.
- A ticket planted without an epic shows up in the last group.

## Related

- [VitePress Wiki](vitepress-wiki.md)
- [Work Tracking](../tickets-workflow/work-tracking.md)
