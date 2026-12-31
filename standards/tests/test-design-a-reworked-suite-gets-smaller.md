# Test Design: A Reworked Suite Gets Smaller

A suite that is cut up, made faster or moved to a cheaper place comes out with fewer lines and fewer seconds, and holds every rule it held before. The rest of test design is in [Test Design](test-design.md).

## Why

A slow suite is moved with all its lines, though other tests hold most of them by now. The cost has a new address, and nobody asked what the lines were for, since that question is asked when a case is written.

## How To Apply

- Each line of the old suite is asked which other check holds it.
- A line another check holds is deleted, never moved.
- A line nothing else holds goes to the lowest level that can hold it ([Test Design: The Pyramid](test-design-the-pyramid.md)).
- A line that is said to be held elsewhere is shown to be: its fault is planted, and the other check turns red ([Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md#before-a-case-is-written)).
- The Done part gives three counts before and after: the lines, the seconds and the rules held. The first two go down, and the third never does.

## Example

A suite of a shop walks from the front page to the receipt in 90 lines and 70 seconds. The totals, the discounts and the stock each have cases by now, so 71 lines go. What is left is that the receipt opens after the payment, which is one case of 6 seconds.

## The Check

- A reviewer sends back a rework that moved every line, with one question: which of them does another check hold?

## Related

- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Test Design: A Case Loads What It Looks At](test-design-a-case-loads-what-it-looks-at.md)
- [A Rework For Structure Names Its Number](../architecture/a-rework-for-structure-names-its-number.md)
