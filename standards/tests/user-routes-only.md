# User Routes Only

A check of the running product walks a route the user can take. A shortcut may set up a state for as many cases as need it, once one case has entered that state the user's own way.

## Why

Every check of a receipt writes an order into the store and opens the receipt by its address. The button at the end of the checkout opens the receipt while the payment is still open, and the receipt is empty. The checks are green, since they started where no user arrives.

## The Route

- A case walks what a user does: in an app a sign-in or a search, in a game a new game or a continue.
- A developer tool's own routes, such as a jump, a scenario or a reset, are never the flow under test.
- A bug only a tool can reach belongs to the tool, and gets a unit test of the tool.
- A picture or a film shown as proof counts as a case.

## The Shortcut

- A shortcut puts the product into a state without the user's input: a user placed on a spot, a clock that is set, a record written into the store, a view opened by its address, the function behind a key called directly.
- One case enters each such state by the user's own input, from the step before it. Nobody plays the whole through for it ([A Whole Is Proven By Its Parts And Their Gaps](a-whole-is-proven-by-its-parts-and-their-gaps.md)).
- Every other case may then start from the shortcut, so the suite keeps its time.
- How a user's hand sends the input is the driver's matter ([A Scripted Player Acts At A Person's Pace](a-scripted-player-acts-at-a-persons-pace.md)).

## The Check

- Every shortcut goes through one helper that takes the name of the state it sets up. A lint refuses a shortcut called outside the helper, from a list the project keeps.
- A case that walks into a state names it on arrival, through a second helper that fails where the same case set that state up by a shortcut.
- A script lists the states the first helper sets up, and fails on each one no case walks into.
- The proof is a planted fault: the button that leads to the state is taken out. The walking case fails, and the cases with the shortcut still pass.

## Related

- [E2E Test Conventions](../e2e/e2e-test-conventions.md)
- [A Bug's Test Reproduces With Real Input](a-bugs-test-reproduces-with-real-input.md)
- [Test Design: The Browser Suite](test-design-the-browser-suite.md)
