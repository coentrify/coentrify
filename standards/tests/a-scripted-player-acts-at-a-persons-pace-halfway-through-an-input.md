# A Scripted Player Acts At A Person's Pace: Halfway Through An Input

A mode that takes over the input, such as a file being dragged or a jug being poured, is tried with every other input pressed in the middle of it, and the build that ships is tried once with any input at any moment. The driver that sends the inputs is in [A Scripted Player Acts At A Person's Pace](a-scripted-player-acts-at-a-persons-pace.md).

Relevant for: a product checked by scripted end-to-end play.

## Why

A person presses a second thing while still holding the first. Each input tested by itself never shows what the second one does.

## How To Apply

- A mode that takes over the input is tested with each input of the modes around it pressed halfway, such as another item picked or a menu opened.
- Nothing the user holds is lost: the action goes on, finishes or puts everything back, as its spec says.
- The inputs around a mode are read from the product's own list of inputs, where it has one, so a new input joins the cases by itself.
- The cases run at the lowest level that holds the state of the input, so all of them stay cheap.
- A planted fault that drops what is held turns the cases red.

## Any Input At Any Moment

A test presses the keys its author thought of, one after another. Another key, pressed while the move of the last one is still under way, can close a shipped build that only logged a line in development.

- Before a release, one run presses any input of the product at any moment, held, short and two at once, in an order drawn from a seed. The run takes about a minute.
- The run plays on the build that ships, as one of the few checks there ([Test Design: The Pyramid](test-design-the-pyramid.md#what-plays)).
- The run judges nothing but a crash, a freeze and an error line, and says how many inputs it sent. A run whose product never answered one fails.
- A failure prints the seed and the last inputs, and the same seed plays them again.
- The fault then gets a small case of its own, at the lowest level that shows it ([A Bug's Test Reproduces With Real Input](a-bugs-test-reproduces-with-real-input.md)).
- What reaches outside the product, such as a purchase, a sent message or the way out, is left out of the inputs, and the run names it.
- The run is trusted once it has failed on a build with a planted fault of this kind.

## An Input Taken Away

- A change that swallows an input or delays it, such as one that ignores the second press of a double click, names every listener of that input in its ticket before it is built.
- The change is tried with the input short, held, repeated and dragged. A hold swallowed at its first press never begins, and the repeats of a held key count as no new press.

## Related

- [A Scripted Player Acts At A Person's Pace](a-scripted-player-acts-at-a-persons-pace.md)
- [Realistic Test Data Variance](realistic-test-data-variance.md)
