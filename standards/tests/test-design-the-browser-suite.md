# Test Design: The Browser Suite

What a browser case checks, and how much time the browser suite may take. The rest of test design is in [Test Design](test-design.md).

## Why

A browser case costs the most to run, so a suite that leans on it makes every landing wait.

## What A Browser Case Checks

- The browser suite checks only what needs the running product, such as input, what one stage hands the next, timing or sound. Everything else stands lower ([Test Design: The Pyramid](test-design-the-pyramid.md)).
- A browser case reaches its moment by seeded state, and walks there only where the walk is what it checks. One case walks into each state that others seed ([User Routes Only](user-routes-only.md)).
- A filing's Check that proposes a browser case names what in it needs the running product.

## The Time Budget

- The browser cases together keep within a time budget the project's testing doc names per machine: the sum of the seconds each case took last, so no run of every case is needed to know it.
- A suite past its budget is cut back, and the budget comes down with each cut, never up ([Suite Budget](../../tools/specs/suite-budget.md)).
- A time measured beside other work says nothing about a case. The verdict of such a run counts, and its time stays open.

## What Runs In Every Case

- A helper or a guard that stands in every case, such as one that ends a case early, is tried before it lands on one case of each shape the suite holds: a page loaded once, loaded twice, closed halfway, and open beside a second tab.
- The ticket names the shapes. Each gets a case with the timing forced, such as an answer held back until its page is gone.
- A run of many cases that passes is no proof, since a fault of timing shows only now and then.

## Related

- [Test Design](test-design.md)
- [Test Design: The Pyramid](test-design-the-pyramid.md)
- [Suite Budget](../../tools/specs/suite-budget.md)
