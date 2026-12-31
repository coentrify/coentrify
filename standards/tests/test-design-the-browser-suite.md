# Test Design: The Browser Suite

Where a check stands in a project's suites, and how fast the browser suite runs. The rest of test design is in [Test Design](test-design.md).

## Why

A browser case costs the most to run, so a suite that leans on it grows slow, and its time shows only when a version is tagged.

## The Pyramid

- A suite is as fast as what it must check allows, and checks only what needs checking.
- Most checks stand in unit tests, the look in story tests, and the browser suite checks only what needs the running product, such as input, a flow between stages, timing or sound.
- A browser case reaches its moment by seeded state, and walks there only where the walk is what it checks. One case walks into each state that others seed ([User Routes Only](user-routes-only.md)).
- A filing's Check that proposes a browser case names what in it needs the running product.

## The Time Budget

- The whole browser suite runs within a time budget the project's testing doc names per machine, with the worker count it was timed at. A suite past it is cut back, and the budget comes down with each cut, never up ([Suite Budget](../../tools/specs/suite-budget.md)).
- A time measured beside other work says nothing about the suite. The cases of such a run count, and its time stays open until the next full run on main, which has the machine alone.

## What Runs In Every Case

- A helper or a guard that stands in every case, such as one that ends a case early, is tried before it lands on one case of each shape the suite holds: a page loaded once, loaded twice, closed halfway, and open beside a second tab.
- The ticket names the shapes. Each gets a case with the timing forced, such as an answer held back until its page is gone.
- A whole run that passes is no proof, since a fault of timing shows only now and then.

## Related

- [Test Design](test-design.md)
- [Suite Budget](../../tools/specs/suite-budget.md)
