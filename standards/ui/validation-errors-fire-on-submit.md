# Validation Errors Fire On Submit

Inline validation errors (max-length, required, format) should appear when the user attempts to submit an invalid input, whatever the gesture. The submit handler reveals the error. A blur event alone is not enough.

## Why

A submit that fails without a word reads as a broken button.

## How To Apply

- With a reveal on blur alone, Enter routes into a handler that bails without a word, and a send button disabled on `!valid` swallows the click.
- Submit handler: on invalid input, an empty required field included, call `markAllAsTouched()` on the form group, or `markAsTouched()` on a lone control, then return without emitting. `markAsTouched()` on a group leaves its fields untouched, so no error shows.
- No error shows while a field is still being typed in, since it is ignored there or annoys.
- An error whose field has been mended goes at once, so the user sees what is left.
- Submit button: disable on loading or locked, never on `!formControl.valid`.
- Whether an empty form disables the submit button is a choice. A button that stays clickable shows what is required on the first click, which is often clearer.
- Tests: bracket the validation (error not visible after fill, visible after the submit gesture). One gesture is enough per [Gestures In Tests](../tests/gestures-in-tests.md).

Rests on: [Filling In And Correcting](../psychology/filling-in-and-correcting.md).

## Related

- [UI Component Design](ui-component-design.md)
- [UI Copy In Template](../angular/ui-copy-in-template.md)
