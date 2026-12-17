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

### The First Test Run

A walk of an imaginary game, Last Ferry, with a default user and no persona: a design with the clock planted away, then the intact design.

- The calibration holds: the planted walk lists the time as missing three times, on the HUD, in the menus and on the phone, and the intact walk finds it at a glance below the minimap.
- The walk found two gaps that were never planted: no plank count anywhere, and twelve trees chopped one by one, a candidate for automation.
- The walk missed the mill's saw, six planks a log, since the user never went west. The world lists the parts of the design a walk never reached.
- The world agent made up an answer for a part the design leaves open, a pause menu. The world names each such part, and those parts are findings on the design.
- A need answered at a glance left no step until the user was asked. The user logs every need, a glance included.
- The user labeled a need found elsewhere that was never found. The outcome follows the world's answer.
- The trace takes a repeat count, expanded by code.
- Relaying by hand is slow, about a minute a step, and each agent turn costs about 75 thousand tokens of context. A runner in code routes the two agents, with lean prompts.
- The struggle shows in the trace: three failed searches for the time, a raft that ignored the user. Emotion is derived from it.

### Next

- A default walk runs with no persona and no context, as the test run did.
- Personas as systems of their own, with their spec and layers.
- Emotion as a result of the struggle in the trace, such as frustration from failed searches and boredom from repetition, driven by the psychology module's findings.
- The proof from the director's project, folded in as lessons.
