# A Shown Value Is Live

Every value a user sees, such as a number, a bar or a status, is read from the thing it speaks about, and something in the product changes that thing.

## Why

A bar gets drawn with a fixed value, and its ticket leaves the real one to a second ticket. That one leaves it to a third, which is never built. Each ticket met its own criteria, and the user looks at a bar that never moves.

## How To Apply

- What a value speaks about is built before the value is shown, and the ticket that shows it waits for that ([Making And Using Are Separate Tickets](../tickets-workflow/making-and-using-are-separate-tickets.md)).
- The ticket that shows a value has a criterion that moves it: "when an order is paid, the day's total grows by its amount".
- A fixed value stands in a drawing or a sample alone, never on a screen a user opens.
- What stays the same by right, such as a price or a maximum, is content, and falls outside this page.

## Where The Value Comes Later

- A value that has to be shown before anything moves it names the ticket that will, and its line in the docs carries `(Not Yet Implemented)` with that ticket's link ([Feature Template](../docs/feature-template.md)).
- The mark goes once the value moves, and never because a ticket closed.
- A value is handed on once. The ticket that takes it over builds it, or goes back to whoever cuts the work.

## The Check

- One check reads the shown values from the screens themselves, so a new one is covered the day it is added. For each it looks for the code of the product that changes what the value reads, with tests and samples left out, and names every value that has none.
- One case per part that shows values draws the part with two different states, and fails where the picture stays the same.
- No test walks through a whole run to see the values move, since each part and what passes between two parts has a case of its own ([A Whole Is Proven By Its Parts And Their Gaps](../tests/a-whole-is-proven-by-its-parts-and-their-gaps.md)).

## Related

- [Communicate State](communicate-state.md)
- [Everything On A Screen Earns Its Place](everything-on-a-screen-earns-its-place.md)
- [Systems Stand Apart From What Shows Them](../architecture/systems-stand-apart-from-what-shows-them.md)
- [Test Design: The Pyramid](../tests/test-design-the-pyramid.md)
