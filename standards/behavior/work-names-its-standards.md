# Work Names Its Standards

A piece of work carries a tag for its kind, and the tag names the few standards that whoever does it reads in full first. Every other standard is opened when the work touches it.

## Why

An agent opens a page only when it knows it needs one. A button gets built without the component rules because nothing said there were any.

## The Tags

| Tag | The kind of work | Its set |
| --- | --- | --- |
| `component` | A part of the UI, such as a button | [UI Components First](../ui/ui-components-first.md), [UI Component Design](../ui/ui-component-design.md), [UI Variants By Function, Not By Color](../ui/ui-variants-by-function-not-by-color.md), [Accessible By Default](../ui/accessible-by-default.md), [Marks For States Differ In Shape](../ui/marks-for-states-differ-in-shape.md) |
| `screen` | A screen or a page | [A Screen Asks One Thing](../ui/a-screen-asks-one-thing.md), [Walk The User's Journey](../ui/walk-the-users-journey.md), [Communicate State](../ui/communicate-state.md), [Visual Grouping](../ui/visual-grouping.md), [A Shown Value Is Live](../ui/a-shown-value-is-live.md) |
| `form` | A form | [Validation Errors Fire On Submit](../ui/validation-errors-fire-on-submit.md), [Communicate State](../ui/communicate-state.md), [Accessible By Default](../ui/accessible-by-default.md) |
| `bug` | A fix | [Fix The Root Cause](fix-the-root-cause.md), [A Bug's Test Reproduces With Real Input](../tests/a-bugs-test-reproduces-with-real-input.md) |
| `outside-data` | Data from a service, a file or a user | [Parse At The Boundary](../code/parse-at-the-boundary.md), [Make Impossible States Unrepresentable](../code/make-impossible-states-unrepresentable.md) |
| `e2e` | An end-to-end test | [E2E Test Conventions](../e2e/e2e-test-conventions.md), [E2E Tests Must Demonstrate Behavior](../e2e/e2e-tests-must-demonstrate-behavior.md) |
| `game-design` | The design of a game or a part of it | [Game Design Laws](../gamedev/game-design-laws.md), [Game Flavors](../gamedev/game-flavors.md), [Game Design Patterns](../gamedev/game-design-patterns.md), [A Rule Holds For All Of Its Kind](a-rule-holds-for-all-of-its-kind.md) |
| `asset` | An asset of a game | [Asset Layers](../gamedev/asset-layers.md), [Quality Has A Number](quality-has-a-number.md) |

- A project adds to a set, or makes one, under `tags` in `coentrify.json`, such as its own design system under `component` ([coentrify.json](../../coentrify-json.md#the-file)).
- The file name of a standard is a tag too, for the one page a single piece of work needs.

## Tagging

- A ticket carries its tags in its `tags` field, and a plan's item names them in its line.
- Whoever gets the work ready tags it: the conductor in refinement, or the agent itself where it works alone.
- One or two tags are normal. Work with four is often more than one piece of work ([A Ticket Has A Size](../tickets-workflow/a-ticket-has-a-size.md)).
- Work no standard bears on, such as a typo, is tagged `none`.

## Reading Them

- Work Tags, a base script in the tools, names the standards when an agent reads a tagged ticket, and prints them for any tag by hand ([Work Tags](../../tools/specs/work-tags.md)).
- The named standards are read before the first edit, and again after a compaction. A summary of one never stands in for it, since it can lose the one line that mattered.
- The index stays open: a standard the work touches and no tag named is opened then and there.
- The review and the tester hold the result against the named standards first, then against any other.

## Keeping The Sets

- A set holds about five standards at most, those a good builder could miss with a wrong result. The Core Rules load by themselves and stand in no set.
- A mistake that a standing but unnamed standard would have caught adds that standard to the tag's set ([Did It Help](always-make-no-mistakes-a-rule-or-a-check.md#did-it-help)).
- A named standard that never bears on its kind leaves the set.

## Related

- [Review Changes Before Reporting Done](review-changes-before-reporting-done.md)
- [Things Of One Kind Are Consistent](things-of-one-kind-are-consistent.md)
- [Ticket Template](../tickets-workflow/ticket-template.md)
