# A Page Holds No Total Of Its Own Rows

A page many branches change, such as a table of the cases still to make, holds its rows and no count of them.

## Why

Git merges two branches that each change a row of their own. A total above the rows is one line that every branch changes, so each rebase stops there, and somebody counts the whole table again.

## How To Apply

- Each row stands on a line of its own.
- A total is read by code, for whoever asks.
- Any other line every branch would change goes the same way, such as a share that is done or a list of who worked on the page.
- A total taken once as the record of a day stays, since no later work moves it.
- The Writing Check, a base script in the tools, warns about an added line whose number equals a count of the page's own table. The check refuses nothing here, since a number can match by chance ([Writing Check](../../tools/specs/writing-check.md#totals)).

## Related

- [Documentation Philosophy](documentation-philosophy.md)
- [Parallel Agents](../tooling/parallel-agents.md)
