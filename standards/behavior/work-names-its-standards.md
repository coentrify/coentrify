# Work Names Its Standards

A piece of work names the few standards it must follow before it starts, and whoever does it reads those in full first. Every other standard is opened when the work touches it.

## Why

An agent opens a page only when it knows it needs one. A button gets built without the component rules because nothing said there were any.

## Naming Them

- The names are links, in the ticket's Standards section, in the plan's item, or in the brief where the work has neither.
- Whoever gets the work ready picks them: the conductor in refinement, or the agent itself where it works alone.
- About five at most. Work that needs more is often two pieces of work ([A Ticket Has A Size](../tickets-workflow/a-ticket-has-a-size.md)).
- A standard is named when a good builder could miss it and the result would be wrong. The Core Rules load by themselves and are never named.
- The standard itself is read, never a summary, since a summary can lose the one line that mattered.
- Work no standard bears on, such as a typo, names none.

## A Set Per Kind

Work of one kind starts from the same set, so nobody finds it twice.

| Kind | The set to start from |
| --- | --- |
| A UI component | [UI Components First](../ui/ui-components-first.md), [UI Component Design](../ui/ui-component-design.md), [UI Variants By Function, Not By Color](../ui/ui-variants-by-function-not-by-color.md), [Accessible By Default](../ui/accessible-by-default.md) |
| A screen | [A Screen Asks One Thing](../ui/a-screen-asks-one-thing.md), [Walk The User's Journey](../ui/walk-the-users-journey.md), [Communicate State](../ui/communicate-state.md), [Visual Grouping](../ui/visual-grouping.md) |
| A form | [Validation Errors Fire On Submit](../ui/validation-errors-fire-on-submit.md), [Communicate State](../ui/communicate-state.md), [Accessible By Default](../ui/accessible-by-default.md) |
| A bug | [Fix The Root Cause](fix-the-root-cause.md), [A Bug's Test Reproduces With Real Input](../tests/a-bugs-test-reproduces-with-real-input.md) |
| Data from outside | [Parse At The Boundary](../code/parse-at-the-boundary.md), [Make Impossible States Unrepresentable](../code/make-impossible-states-unrepresentable.md) |
| An end-to-end test | [E2E Test Conventions](../e2e/e2e-test-conventions.md), [E2E Tests Must Demonstrate Behavior](../e2e/e2e-tests-must-demonstrate-behavior.md) |
| A game asset | [Asset Layers](../gamedev/asset-layers.md), [Quality Has A Number](quality-has-a-number.md) |

- A set is a start. The work drops what does not bear on it, and adds the rules of its framework and its language.
- A project keeps its own sets in its workspace docs, for kinds this page lacks or sees differently, with the kind's own design system in them.

## Doing The Work

- The named standards are read before the first edit, and again after a compaction.
- The index stays open: a standard the work touches and nobody named is opened then and there, and is added to the work.
- The review and the tester hold the result against the named standards first, then against any other.
- A mistake that a standing but unnamed standard would have caught adds that standard to the kind's set ([Did It Help](always-make-no-mistakes-a-rule-or-a-check.md#did-it-help)).
- A named standard that never bears on its kind leaves the set.

## Related

- [Review Changes Before Reporting Done](review-changes-before-reporting-done.md)
- [Things Of One Kind Are Consistent](things-of-one-kind-are-consistent.md)
- [Ticket Template](../tickets-workflow/ticket-template.md)
