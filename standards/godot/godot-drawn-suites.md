# Godot Drawn Suites

A suite that reads instanced or drawn state runs drawn, and the quiet runner refuses a headless run of one.

## Why

A headless Godot keeps no MultiMesh instance data and draws no picture, so a check that reads them back finds nothing, and the failure reads as a fault of the product.

## How To Apply

- The project's suite list marks each suite drawn or headless.
- A suite is drawn where it reads a MultiMesh's instances, a drawn picture, a baked sprite, the pointer or the mouse.
- A suite runs headless only where it prints the same passing lines headless as drawn, shown once by running it both ways.
- The quiet runner refuses a headless run of a drawn suite at once, before any lock, naming the suite and the reason ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- A drawn suite needs the screen unlocked, so nothing essential picks one: no landing, no gate, no nightly run and no release. A drawn suite runs by its name alone, for a capture or a look.
- A verdict that reads no picture, such as a position, a count or a bound, stands in a headless suite, so a headless suite covers the file.
- The pick and the nightly run name each drawn suite they leave out, with the command that runs it. A fault only a picture shows lands unseen until that run.
- Drawn suites share the graphics card in the quiet runner's drawn lane, as wide as the card holds, since Godot past it stalls on the card's fences, on Metal printing `timeout waiting for fence`.

## The Check

- A runner test starts a drawn suite headless and expects the refusal, and fails with the refusal planted out.
- A test fails a suite in the suite list that carries no mark.
- A test fails a pick or a merge that asks for a drawn suite, and fails with the picker's filter planted out.

## Related

- [Silent Runs](../gamedev/silent-runs.md)
- [Godot Drawn Runs On A Locked Screen](godot-drawn-runs-on-a-locked-screen.md)
