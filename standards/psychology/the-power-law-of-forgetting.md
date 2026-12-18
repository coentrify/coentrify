# The Power Law Of Forgetting

A memory fades fast at first and ever more slowly after, as a power of the time since it was last used. Each use adds strength of its own, so a thing used often or lately is held, and a thing left alone slips.

## Why

A player forgets what a game taught and stopped using, so what a player still knows after a stretch of play follows from when each thing was last used.

## The Evidence

- Wixted and Ebbesen 1991, On the form of forgetting, Psychological Science 2(6), 409-415, [doi:10.1111/j.1467-9280.1991.tb00175.x](https://doi.org/10.1111/j.1467-9280.1991.tb00175.x). A power function fit forgetting better than an exponential, across delays from seconds to weeks.
- Anderson and Schooler 1991, Reflections of the environment in memory, Psychological Science 2(6), 396-408, [doi:10.1111/j.1467-9280.1991.tb00174.x](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x). How often and how lately a thing comes up predicts whether it is needed next, and memory tracks the same power laws.
- Anderson, Bothell, Byrne, Douglass, Lebiere and Qin 2004, An integrated theory of the mind, Psychological Review 111(4), 1036-1060, [doi:10.1037/0033-295X.111.4.1036](https://doi.org/10.1037/0033-295X.111.4.1036). ACT-R's base-level learning sums the uses of a memory, each fading as its age to the power of minus a decay, 0.5 by default.
- Pavlik and Anderson 2005, Practice and forgetting effects on vocabulary memory, Cognitive Science 29(4), 559-586, [doi:10.1207/s15516709cog0000_14](https://doi.org/10.1207/s15516709cog0000_14). The same model, with the decay set per use, fit the spacing of practice.
- How solid: solid, for the shape of forgetting and for the sum of uses.

## Limits

- The decay of 0.5 is a default fit to lists of words and facts. A game's mechanics and places may fade at another rate.
- Time in the research is real time. A model that counts in steps of play assumes each step stands for a like stretch of time.
- How strongly a thing was learned at first, such as one that answered a question, adds to its strength only as an assumption of the model.

## The Laws On It

- [Adopt, Repeat, Confirm (ARC)](../gamedev/game-design-laws-guidance.md#adopt-repeat-confirm-arc) - the time between the uses decides what is left to confirm
- [Earned Progress](../gamedev/game-design-laws-progress.md#earned-progress) - the beginnings fade, so the game brings a reminder back

## Related

- [Retrieval Practice](retrieval-practice.md)
- [Cognitive Load](cognitive-load.md)
