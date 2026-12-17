# Plan

The work toward 0.8.0.

## The Player Simulation

The dummy playtest of #403, as the director shaped it: a simulation of a player's thoughts walked against the game's design, never a run of the build. The simulation finds a blockade before anything is built or tested.

- A thought is a need, such as knowing the time.
- The player looks where the need is expected, from the conventions and what the game has introduced: the clock below the minimap.
- The search ends in found, found elsewhere through something introduced earlier (the phone), or missing.
- A missing need is flagged with the player's context, so it can be built as an emergent feature.
- A deliberate absence, such as a game about time with only physical clocks, is marked in the design, and the simulation then checks that the player finds it or is introduced to it.
- Counters in the simulation flag too many steps for a goal, and a repetition, such as ten of the same manual act, as a candidate for automation in a second or third loop.
- A persona is a system built by the coentrify approach, with its spec and layers, never a prompt.
- Emotion is a system too, and a focal point, since models are weak at it.

### Built

- The Thought Walk in the tests module, and the Walk Tally that counts a trace.

### Next

- Personas as systems of their own, with their spec and layers.
- Emotion as a system, driven by the psychology module's findings, such as frustration from failed searches and boredom from repetition.
- The proof from the director's project, folded in as lessons.
