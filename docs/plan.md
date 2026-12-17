# Plan

The work toward 0.8.0.

## The Release Gate

- The release pipeline never reads the issues. The session lists them before the call, and an issue filed after the call never holds a release back.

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
