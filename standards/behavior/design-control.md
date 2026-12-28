# Design Control

The level of design control says how deep the director's say goes, for each area of a project. The director decides everything down to that level, and the agents decide what lies below it, under veto.

## Why

Work goes on by itself, so the choice that is left is which decisions are the director's. A director who loves the characters and never opens the settings wants a say in every face, and in no menu.

## The Levels

Each level holds the ones before it.

| Level | The director decides | A finished thing |
| --- | --- | --- |
| `direction` | what it is, who it is for and how it should feel | is named in a line, and one in ten is shown |
| `concept` | the look or the idea, picked from a few | is named in a line, and one in ten is shown |
| `system` | the rules things share, such as colors, materials, sound and feel, and the first of each kind | counts as done at its landing, and is shown under veto |
| `thing` | every thing, such as each car, screen or sound | counts as done at the director's verdict |
| `detail` | the choices inside a thing, such as a curve or a label | is asked about while it is made, and counts as done at the verdict |

- `system` is the default, since one verdict there changes many things at once.
- A detail is no question at any level but `detail`: it takes the agents' recommendation under veto.
- At `direction` the agents also call the phase gates, on their check questions, and pick the stack. From `concept` on, both are the director's.
- A level is about the design alone. An act that cannot be undone or that the world sees stays the director's at every level ([Judgment Is Handed Over Per Kind](../tickets-workflow/judgment-is-handed-over-per-kind.md#always-asked)).

## Per Area

- `designControl` in `coentrify.json` holds one level, or a level per area beside a `default`, such as `{ "default": "system", "characters": "detail", "menus": "direction" }`.
- An area is a kind of thing or a group of kinds, in the project's own words. A kind's own level goes before its group's, and that before the default.
- The gates and the stack follow the default.
- The director says it in loose words, such as "I want to decide every character" or "the menus are yours". The agent writes the level, and says so in a line.

## It Moves

- A level the director set for an area stays until the director changes it.
- The default is where every other kind starts. From there a kind moves by itself: it goes a level lighter as the agents prove they know the director's verdict, and back to `thing` at a veto ([Judgment Is Handed Over Per Kind](../tickets-workflow/judgment-is-handed-over-per-kind.md)).

## Below The Level

- What the agents decide is made with the same care, and never with the average ([Filling A Gap](filling-a-gap.md)).
- The agents' choices land in the docs at once, under veto ([Flag Every Addition Of Your Own](flag-every-addition-of-your-own.md)).
- A remark from the director on something below the level is feedback like any other, and changes no level by itself.

## Related

- [Filling A Gap](filling-a-gap.md)
- [How The Director Talks](how-the-director-talks.md)
- [Judgment Is Handed Over Per Kind](../tickets-workflow/judgment-is-handed-over-per-kind.md)
- [What The Director Sees](../tickets-workflow/what-the-director-sees.md)
