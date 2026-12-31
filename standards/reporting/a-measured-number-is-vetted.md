# A Measured Number Is Vetted

A number that a decision rests on, such as a speedup, a load time or a frame time, is measured against its noise and explained before anyone acts on it.

## Why

A number that falls within its own noise, or that measures skipped work, a cache or an error, sends a decision the wrong way with the authority of a measurement.

## Before The Run

- The decision the number serves is written down, and so is the gap that would change it.
- The baseline is measured before the change, on the same machine and the same build.

## The Run

- The two sides run alike, alternated, five runs each at least, and report their median and their range.
- A gap smaller than the run-to-run range is no difference, and the result reads inconclusive.
- Errors and failed runs are counted, never dropped.

## Beside The Seconds

- A claim about speed names a count the load of the machine cannot move, such as steps, frames, calls or processes started, beside the seconds. Other work on the machine can double the time of a run, and never changes how much the run did.
- The seconds alone count only from a run that had the machine to itself, and the claim says so.
- A count shows that the work got less, and never what a step costs. A change that leaves the count alone and makes each step cheaper is shown by seconds from an idle machine.

## A Log Read For Its Times

- Every line of a log that is read for its times carries a time, put there by the runner that passes the lines on. A log with a time on some lines hides a wait between two others.
- A gap belongs to whatever ran between its two lines, and never to the second line alone. A cost read off a gap is called argued until every line between carries a time ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).
- A program that holds its output back is set to write each line at once, since the time on a line is when the line arrived.

## The Explanation

- The number names what limits it, such as the network, the disk or one hot function.
- What else the number could be measuring, such as skipped work, a warm cache or an early error, is ruled out with evidence, such as a count of the work done inside the timed region.
- The number gives its share of the whole, end to end, so a large gain in a small part reads as small.

## Related

- [Profile Before Optimizing](../gamedev/profile-before-optimizing.md)
- [Frame Budget](../gamedev/frame-budget.md)
- [Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)
