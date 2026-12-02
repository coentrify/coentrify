# Time In A Browser Case

A browser case that holds or reads time follows the page's clock, the order of its saves and how long a thing stays put, so it holds on a busy machine too.

## Why

Browser cases that hold or read time pass alone and fail under load, and the cause hides in time the case never looked at.

## How To Apply

- The browser context owns the page's clock, never the page. A case that opens more than one page in a context lets the held clock go between the openings, or reuses one page.
- A seed is dated when it is made, and an app that saves on its own, such as a game with an autosave, saves again behind it. A case leaves the running app before it seeds, so the seed is dated after the last save and the load never finds it outdated.
- A thing at rest is a stretch of the page's time in one place, such as a second of the held clock. Two looks that agree are no rest: they catch the slow start of a push, or the tail of an ease-out.

## Related

- [E2E Tests Must Demonstrate Behavior](e2e-tests-must-demonstrate-behavior.md)
- [Real Input For Frame Races](real-input-for-frame-races.md)
- [One Check For Many Canvas Clicks](one-check-for-many-canvas-clicks.md)
