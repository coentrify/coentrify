# No Signal Read In A Pipeline

A function an observable's pipeline runs, an operator's own and every function it calls, reads no signal. A value the pipeline needs is handed in as an observable, sent along by the event that starts it, or read after the pipeline in a `computed`.

## Why

An observable can emit inside an effect, such as a service's subject nexted by a method the effect calls, and its pipeline then runs inside that effect. A signal read there becomes a dependency of the effect, which runs again at every change of the signal, and loops forever when its own run changes that signal. A signal read is a plain call, so no build or test sees it.

## How To Apply

- A pipeline that derives state takes the value with its source: the signal through `toObservable`, joined in a `combineLatest`.
- An event, such as a click that saves, sends the value along: the handler reads the signal, `save$.next(this.form())`. Joined in a `combineLatest`, the save would run again at every edit after the first click.
- A part of the result that rests on signals alone is read after the pipeline, in a `computed` over the pipeline's `toSignal`.
- `untracked` around a read keeps the effect out, and leaves the pipeline's result stale until its source emits again, so it is no fix.
- A function handed to `computed`, `effect`, `linkedSignal` or `afterRenderEffect` runs in a reactive context of its own, and may read signals.
- The Pipeline Signal Check, a spec in the tools, holds the rule: a project builds it on its own TypeScript compiler, as a hygiene case or a lint step ([Pipeline Signal Check](../../tools/specs/pipeline-signal-check.md)).

## Related

- [Use Modern Angular Template APIs](use-modern-angular-template-apis.md)
