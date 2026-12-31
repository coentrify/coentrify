# A Scripted Player Acts At A Person's Pace: Halfway Through An Input

A mode that takes over the input, such as a file being dragged or a jug being poured, is tried with every other input pressed in the middle of it. The driver that sends the inputs is in [A Scripted Player Acts At A Person's Pace](a-scripted-player-acts-at-a-persons-pace.md).

Relevant for: a product checked by scripted end-to-end play.

## Why

A person presses a second thing while still holding the first. Each input tested by itself never shows what the second one does.

## How To Apply

- A mode that takes over the input is tested with each input of the modes around it pressed halfway, such as another item picked or a menu opened.
- Nothing the user holds is lost: the action goes on, finishes or puts everything back, as its spec says.
- The inputs around a mode are read from the product's own list of inputs, where it has one, so a new input joins the cases by itself.
- The cases run at the lowest level that holds the state of the input, so all of them stay cheap.
- A planted fault that drops what is held turns the cases red.

## An Input Taken Away

- A change that swallows an input or delays it, such as one that ignores the second press of a double click, names every listener of that input in its ticket before it is built.
- The change is tried with the input short, held, repeated and dragged. A hold swallowed at its first press never begins, and the repeats of a held key count as no new press.

## Related

- [A Scripted Player Acts At A Person's Pace](a-scripted-player-acts-at-a-persons-pace.md)
- [Realistic Test Data Variance](realistic-test-data-variance.md)
