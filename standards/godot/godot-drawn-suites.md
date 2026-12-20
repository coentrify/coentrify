# Godot Drawn Suites

A suite that reads instanced or drawn state runs drawn, and the quiet runner refuses a headless run of one.

## Why

A headless Godot keeps no MultiMesh instance data and draws no picture, so a check that reads them back finds nothing, and the failure reads as a fault of the product.

## How To Apply

- The project's suite list marks each suite drawn or headless.
- A suite is drawn where it reads a MultiMesh's instances, a drawn picture, a baked sprite, the pointer or the mouse.
- A suite runs headless only where it prints the same passing lines headless as drawn, shown once by running it both ways.
- The quiet runner refuses a headless run of a drawn suite at once, before any lock, naming the suite and the reason ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- Drawn suites share the graphics card in the quiet runner's drawn lane, as wide as the card holds, since Godot past it stalls on the card's fences, on Metal printing `timeout waiting for fence`.

## The Check

- A runner test starts a drawn suite headless and expects the refusal, and fails with the refusal planted out.
- A test fails a suite in the suite list that carries no mark.

## Related

- [Silent Runs](../gamedev/silent-runs.md)
- [Godot Drawn Runs On A Locked Screen](godot-drawn-runs-on-a-locked-screen.md)
