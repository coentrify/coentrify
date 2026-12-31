# Systems Stand Apart From What Shows Them

In a product with an engine or a heavy screen, each system, such as combat, trade or a booking, holds its rules in a module that knows no scene, no screen and no other system. What the user sees stands outside the module and asks it.

## Why

A rule in a screen's script can only be tried by loading the screen, so a small change waits minutes on its tests. Two features meet in the same files, and neither changes without the other.

## The Three Parts

- The core holds the rules of the system and their state, as plain code (a functional core). No scene, no screen, no asset and no type of the engine is named in it.
- The adapter is one thin file between the core and the engine, which hands the core what comes in and hands on what the core answers (ports and adapters).
- The presenters are the scenes, the screens and the sounds (humble objects). A presenter passes on what the user did and the time gone by, shows what the system answers, and decides nothing.
- An asset holds no rule. A door knows how it swings, and the system of locks knows whether it opens.

## Between Two Systems

- Two systems never call each other. What one leaves for the other goes across as a plain value, such as a finished job, carried by the code that starts them both.
- What goes across is a line of the spec, with a case of its own ([Test Design: Every Case Earns Its Run](../tests/test-design-every-case-earns-its-run.md)).
- What several systems need, such as chance, stands in a small core module they all depend on, which depends on none of them.

## Time And Chance

- Both come in from outside: the core is handed the seconds gone by and a source of chance with a seed, so a test gives the same result every time ([Deterministic Simulation](../gamedev/deterministic-simulation.md)).

## How To Apply

- The borders are what counts, and the language of the core is the project's choice.
- A new system starts in its three parts.
- In a product that grew without borders, a feature gets its system cut out first, and only the system the feature needs. The cut never takes longer than it pays.
- A move of more than that is a rework of its own, with its number ([A Rework For Structure Names Its Number](a-rework-for-structure-names-its-number.md)).
- A web app takes its layers from [App-Shield](app-shield.md), where the layer called core means the generic services and holds no business rule.

## The Check

- A check reads the imports of each system's core and refuses one that names the engine, a scene, a screen or another system. A tool the stack has already does this, such as dependency-cruiser or ESLint's `no-restricted-imports`. For an engine's own language, a search through the core's files does.
- The tests of a system's rules run with no scene loaded ([Godot Unit Tests Without A Scene](../godot/godot-unit-tests-without-a-scene.md)).

## Related

- [A Shown Value Is Live](../ui/a-shown-value-is-live.md)
- [Converge Only Once Proven](converge-only-once-proven.md)
- [Test Design: A Case Loads What It Looks At](../tests/test-design-a-case-loads-what-it-looks-at.md)
- [Test Design: A Test Holds A System](../tests/test-design-a-test-holds-a-system.md)
