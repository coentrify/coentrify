# Placing Feedback Starts From The Least

Relevant for: a game in which the player places things.

The first version of a placing tool shows the least that works, and a sign is added only where a player got stuck without it.

## Why

A tool that draws the whole grid, fills every square and writes what to do next is taken apart again round by round. Starting from the least saves those rounds.

## Where The Thing Stands

- The held thing stands where the player points, on a blocked place as well. A thing may snap to the grid, and never to the nearest place it fits, since the game then picks the place ([No Yellow Paint](game-design-laws-guidance.md#no-yellow-paint)).
- A press on a blocked place builds nothing, and the marked squares show why.

## What Shows

- Feedback stands where the hand is busy: the squares under the held thing, never the whole grid.
- A square that is blocked is marked, and the others stay neutral. One calm color for all of them says that the thing fits.
- The mark is more than a color, such as red with a cross ([Every Sense Carries It](game-design-laws-ui.md#every-sense-carries-it)).
- An outline is enough, since a fill hides the floor the player is judging.
- A thing with a side that matters, such as the side a machine is used from, gets one small mark there. Other things get none.
- A label at a thing names it, and never orders the next step ([Labels Name, Never Order](game-design-laws-ui.md#labels-name-never-order)).

## Related

- [Explain A Refusal, Never Warn](explain-a-refusal-never-warn.md)
- [Everything On A Screen Earns Its Place](../ui/everything-on-a-screen-earns-its-place.md)
