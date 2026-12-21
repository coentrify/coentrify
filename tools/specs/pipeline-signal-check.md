# Pipeline Signal Check

A spec for a check that refuses a signal read inside an observable's pipeline, followed through every call the pipeline makes into the project's own code ([No Signal Read In A Pipeline](../../standards/angular/no-signal-read-in-a-pipeline.md)). The check needs the project's own TypeScript config and compiler, so a project builds it, as a hygiene case or a lint step.

## Where It Runs

- Beside the hygiene checks, on every commit that touches the app's TypeScript, and in the main checks.
- The check builds a program from the app's TypeScript config and reads it through the type checker, in about the time of one compile.

## What It Does

- The check finds every `pipe` call on a value whose type is an observable.
- The check walks each operator, and follows every call and every function handed on into the project's own code through the type checker: functions, methods, getters, and properties holding an arrow, another class's included.
- The check refuses each call of a value whose type carries Angular's signal brand, the property named for the `SIGNAL` symbol, and each `untracked` handed a signal.
- A function handed to `computed`, `effect`, `linkedSignal` or `afterRenderEffect` runs in a reactive context of its own, and is skipped.
- A signal behind a plain function value, such as a callback a class is given, is out of its sight.
- The failure names the pipe, the chain of calls and the read, then No Signal Read In A Pipeline and the fix: for state, hand the value in through `toObservable` in a `combineLatest`, for an event, send the value with the event, or read it after the pipeline in a `computed`.

## The Check

- A read in an operator refuses, and so does a read in a method the operator calls, in another class's method, in a function handed to the operator, in a getter, and inside `untracked`.
- A value handed in through `combineLatest` or sent with its event passes, and so do a write, a `computed` made inside the pipeline and a read after the pipeline.
- Each refusal names the pipe, the chain of calls and the read.
