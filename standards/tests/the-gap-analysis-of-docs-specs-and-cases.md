# The Gap Analysis Of Docs, Specs And Cases

Every spec line is checked by one case at the lowest level that can check it, and every case runs for a line, so the docs, the specs and the cases tell one story.

## Why

A line without a case is a claim no one checks. A case without a line checks what no one asked for and costs every run.

## How To Apply

- Every spec line has one case, at the lowest level that can check it ([Test Design: The Browser Suite](test-design-the-browser-suite.md#the-pyramid)).
- No case runs without a spec line it checks.
- A line is called unmet only after a search of the whole code, never from the line's own module alone.
- A check that cannot fail on its own fault is removed, or rebuilt until a planted fault fails it ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).
- The Done part names the lines the analysis closed, the lines already covered, and the lines left without a measure, each with its reason ([The Done Part](../tickets-workflow/the-done-part.md)).

## Related

- [Test Design](test-design.md)
- [Building A Ticket](../tickets-workflow/building-a-ticket.md)
