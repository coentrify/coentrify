# Profile Before Optimizing

An optimization starts from a measure: the profiler names the hot spot, one change is made, and the measure is taken again.

## Why

Time spent where the profiler shows nothing is lost, and a guess at speed costs readability for no gain.

## How To Apply

- An optimization is work of Alpha on, or a fix for a frame so slow that it blocks play ([Frame Budget](frame-budget.md#when-it-is-measured)).
- The benchmark scene runs first, and the profiler names the system and the function where the time goes.
- One change at a time, then the benchmark scene again, so each change shows its own gain.
- The Done part holds the numbers before and after: the 99th percentile frame time and the system's time ([The Done Part](../tickets-workflow/the-done-part.md)).
- A change that gains nothing measurable, a gain beyond the run-to-run range, is undone ([A Measured Number Is Vetted](../reporting/a-measured-number-is-vetted.md)).
- No micro-optimization that costs readability goes in without a measure that shows its gain.
- A choice of Fast By Design needs no measure, since it is part of the design ([Fast By Design](fast-by-design.md)).

## Related

- [A Measured Number Is Vetted](../reporting/a-measured-number-is-vetted.md)
- [Frame Budget](frame-budget.md)
- [Fast By Design](fast-by-design.md)
