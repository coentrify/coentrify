# Angular Craft Terms

The established terms of the crafts the angular standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Components And Templates](#components-and-templates) - how components render and take content
- [Dependency Injection](#dependency-injection) - how services are provided and swapped
- [Routing](#routing) - which routes a user can reach
- [Signals And Reactivity](#signals-and-reactivity) - how state flows and changes are detected

## Components And Templates

- built-in control flow - the `@if`, `@for` and `@switch` blocks that replace structural directives
- content projection - a component taking markup from its consumer through `ng-content`
- extended diagnostics - extra compiler checks, such as NG8011 for content lost to a control flow block
- `::ng-deep` - a deprecated selector that pierces view encapsulation
- signal input - an `input()` read as a signal, replacing the `@Input()` decorator
- signal query - `viewChild()` and `contentChildren()`, which return signals
- standalone component - a component that declares its own imports, with no NgModule
- template type checking - the compiler checking bindings in templates against their types
- `track` - the expression a `@for` block uses to match items to their elements
- two-way binding - a value bound both ways, through `model()`
- view encapsulation - styles scoped to their own component's template

## Dependency Injection

- dependency injection - the injector handing a class its collaborators
- `inject()` - the function that reads a dependency from the current injector
- injection token - a token for a dependency that has no class, such as an interface
- provider - a rule that tells the injector what to hand out for a token
- service - an injectable class that holds logic or state shared across components
- `useClass` - a provider that hands out another class for a token, such as a mock

## Routing

- `CanActivate` - a guard that blocks navigation to a matched route
- `CanMatch` - a guard that decides whether a route is matched at all, so another can match instead
- lazy loading - loading a route's code only when the route is visited
- redirect - a route that sends the user to another path
- route guard - a function that allows or blocks a route
- `UrlTree` - a parsed URL a guard may return to redirect
- wildcard route - the `**` route at the end of the table that catches every unmatched path

## Signals And Reactivity

- change detection - Angular checking components for changed state and updating the view
- `computed` - a signal derived from other signals and cached until they change
- dependency tracking - a reactive context recording every signal it reads as a dependency
- `effect` - a function that runs again whenever a signal it read changes
- `ExpressionChangedAfterItHasBeenChecked` - the development-mode error NG0100, a value changed during a check
- interop - `toSignal` and `toObservable`, the bridges between signals and observables
- observable - an RxJS stream of values over time
- operator - an RxJS function in a pipeline, such as `map` or `switchMap`
- reactive context - a scope that tracks signal reads, such as a `computed` or an `effect`
- signal - a reactive value that notifies its readers when it changes
- `untracked` - a read of a signal that records no dependency
- zoneless - change detection driven by signals and events, with no Zone.js

## Related

- [Craft Terms](../docs/craft-terms.md)
