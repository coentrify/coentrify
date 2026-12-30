# UI Styleguide: The Sweep

The sweep that takes a picture of every entry also measures it, at its ends, and fails on what is covered or cut. What the styleguide holds is in [UI Styleguide](ui-styleguide.md).

## Why

A view breaks although each of its parts is right by itself: a notice slides in over the button that confirms the order, or a street name of 40 letters runs off its label. A check of that one pair leaves the next pair free to collide, and nobody names a pair they did not think of.

## What Is Listed

- Every component of the styleguide, read off its index.
- Every view of the product in each of its states, with everything that can be on the screen at that moment.
- A product that draws a scene, such as a map or a game, hands the sweep the box of what the user has to see in it.

## The Ends

Each entry is drawn at its ends, where a layout breaks:

- the shortest and the longest text its data allows
- empty and full
- the smallest window the product supports, and the usual one

## What Fails

- Two boxes that overlap with no relation between them. A part that lies over another on purpose stands as a relation in its spec, which the sweep reads ([A Part Names What It Touches](../behavior/a-part-names-what-it-touches.md)).
- A box cut by its container or by the window.
- A text longer than its box.
- A thing the user has to see that lies under anything at all ([Never Obscure Information The User Needs](never-obscure-information-the-user-needs.md)).

## The Check

- The failure names the view, the state, the content, the window and both parts.
- The sweep prints how many views and boxes it read, and fails at none.
- Two planted faults prove the sweep: a label given its longest text, and a notice laid on a button.
- A landing measures the views its change reaches, and the full run measures them all ([Run What A Change Reaches](../tests/test-design-run-what-a-change-reaches.md)).
- A check written for one pair stays only for what the sweep cannot see.

## Related

- [UI Styleguide](ui-styleguide.md)
- [Layers Are One Named Scale](layers-are-one-named-scale.md)
- [A Part Names What It Touches](../behavior/a-part-names-what-it-touches.md)
