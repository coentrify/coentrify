# Test Design

Tests are organized along the [App-Shield](../architecture/app-shield.md) layers. Each layer has its own test profile and tests only what that layer is responsible for. Lower-layer behavior is assumed to work because it has its own tests there.

## Why

A failing test points at the layer that broke, and every run pays for what it catches.

## Test Profile Per Layer

- ui - presentational components, design tokens. Unit + integration + styleguide.
- app - app shells, routing, feature wiring. Unit + e2e.
- data - API clients, mappers, caches. Scenario tests, one per request and response variant against the client.
- core - generic services, guards, interceptors, stores and utilities. Unit only.
- config - types and tokens, with no logic of their own. Scenario tests vary the configuration to catch drift.

## Honor Each Test Type's Implied Principles

Unit, integration, e2e, scenario and styleguide tests each carry implied principles for what they cover and what they leave alone. Stick to the implied principles instead of bending a type to plug a coverage gap. An awkward fit signals that the design needs adjusting.

## Tests Must Be Independent

No test depends on state, fixtures or side effects left behind by another. Each test owns its setup and cleanup ([Test Design: A Run Leaves Nothing Behind](test-design-a-run-leaves-nothing-behind.md)), so ordering, parallelism and partial reruns all produce the same result.

## Records Come From The Product

A test makes a record through the product's own constructor, and sets only the fields its case is about ([Test Design: Records Come From The Product](test-design-records-come-from-the-product.md)).

## Every Case Earns Its Run

Each case catches a failure no other case catches, runs once and checks a spec line ([Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)).

## A Case Loads What It Looks At

A case loads the bare minimum it needs to test its thing properly ([Test Design: A Case Loads What It Looks At](test-design-a-case-loads-what-it-looks-at.md)).

## The Pyramid

Each thing is tested once, by itself, at the lowest level that can test it, and a test of the whole never tests its parts again ([Test Design: The Pyramid](test-design-the-pyramid.md)). A test holds a system, and content gets none ([Test Design: A Test Holds A System](test-design-a-test-holds-a-system.md)).

## The Browser Suite

What a browser case checks and the browser suite's time budget are in [Test Design: The Browser Suite](test-design-the-browser-suite.md).

## One Mock Layer Per Test Type

Each test type mocks the backend at exactly one layer, never at two for the same flow. Doubling up multiplies setup, hides which mock is answering and makes the test brittle to either layer changing.

## Execution Strategy

- A change runs the checks it reaches, each case once, and no run plays every case ([Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)).
- Reports upload as build artifacts every run.
- Expensive diagnostics (traces, videos, screenshots) upload only on failure.

## How To Apply

- When adding a test, pick the profile from its layer.
- A check that needs no browser is a unit test, never an e2e case.
- A test in an engine's scene tree finds its nodes by a tag of their own, such as a group or a meta value, never by name, since an engine renames a second node of one name and a search by name misses it.
- A test on a script's exit code hands the script's output to the expectation as its message, so the first failure holds its cause.
- Set coverage thresholds only after the test design has stabilized. Start with critical-path coverage and tighten over time.

## Related

- [A Rule For Every Input](a-rule-for-every-input.md)
- [Test Design: A Case Loads What It Looks At](test-design-a-case-loads-what-it-looks-at.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Test Design: Quick Checks First](test-design-quick-checks-first.md)
- [Test Design: Records Come From The Product](test-design-records-come-from-the-product.md)
- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)
- [Test Design: The Browser Suite](test-design-the-browser-suite.md)
- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)
- [App-Shield](../architecture/app-shield.md)
- [Test The System Behind A Mock](test-the-system-behind-a-mock.md)
- [Lightweight Test Reporting Only](../tooling/lightweight-test-reporting-only.md)
