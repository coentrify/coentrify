# Communicate State

Every state the user cares about - loading, empty, error, success, disabled/locked - must be visibly communicated. Never leave a state silent, and never let one state masquerade as another (an error rendered as "no results", a load in progress rendered as empty).

## Why

The user always knows what the system is doing.

## How To Apply

- Model async data as explicit states (loading / loaded / empty / error) instead of a single value with an empty fallback. Each state gets its own affordance: skeleton or spinner, empty state, error callout, success toast.
- A change shows where the user is looking, or moves as it happens. A change elsewhere on the screen, or during a reload, is missed even when it is large.
- A wait longer than a second shows that something is going on. A wait longer than ten seconds shows how far it is, and has a way out.
- Disabled or locked controls signal why they are inert.
- Marks that tell states apart differ in shape, seen in gray at their smallest size before they are used ([Marks For States Differ In Shape](marks-for-states-differ-in-shape.md)).
- Use an existing design-system component for the feedback (callout, toast, empty state) per [UI Components First](ui-components-first.md).
- Visibility of system status is the first usability heuristic.
- A failed fetch that falls back to an empty list tells the user there is nothing, when the truth is that it could not load.

Rests on: [Change Blindness](../psychology/change-blindness.md), [Response Time Limits](../psychology/response-time-limits.md), [Controllability](../psychology/controllability.md).

## Related

- [A Wait Has A Limit](a-wait-has-a-limit.md)
- [A Shown Value Is Live](a-shown-value-is-live.md)
- [Validation Errors Fire On Submit](validation-errors-fire-on-submit.md)
- [UI Component Design](ui-component-design.md)
- [UI Copy In Template](../angular/ui-copy-in-template.md)
