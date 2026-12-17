# Plan

The work toward 0.8.2.

## The Thought Walk

The rest of #403, carried from 0.8.1.

### The Player

The walk becomes a player that learns, built from one loop and its memory, never a catalog of needs.

- The loop: what the player knows, a question, the options, an action, the result, a reading of it, and new questions.
- The primitives are fixed: ask, list the options, look, recall, act, read a result, and judge whether a thing is interesting. Every need emerges from running them.
- A small local model takes each step, briefed fresh every time with the player's short-term memory.
- Code holds the memory: short-term with a hard cap, long-term facts, and skills.
- A skill is a procedure that worked, compiled into a routine that runs with no model call, so a known step is skipped and the player grows fast enough to win a fight.
- The model wakes on a surprise, a result that breaks a prediction.
- The persona enters at whether a thing is interesting, which picks the questions worth chasing, through the flavors.
- One player walks two worlds: the design, answered by the world agent before anything is built, and later the build, through the screen and real inputs.

### What Others Built

Systems that cover parts of the player, and what to take from each, most valuable first.

- Grammar-constrained output, as llama.cpp and Outlines force it, keeps a tiny model on format on every call.
- A skill joins the library only after a check confirms it worked, as in Voyager and Buddy, so no routine compiles from one lucky success.
- Memories scored by importance and retrieved by recency, importance and relevance, as in Generative Agents, so overload drops the least important question, never just the oldest.
- Activation decay and compilation over repeated use, as in ACT-R, give defensible numbers for forgetting and learning.
- A surprise computed in code from the expectation and the result, with a filter for noise that keeps surprising without mattering.
- Reflection that turns many facts into an understanding of the game, as in Generative Agents and Cradle.
- The learning slope across skill levels, as PlayCraft measures it, for the veteran and the new player.
- A trace replayed as a regression script, as in Buddy, so every walk also yields a test.
- A readable think-aloud beside the numbers, as in UXAgent.
- Personas checked against real players' traces before their differences count, as in the work on procedural personas.
- The walk is ahead of all of these in one way: memory in code, the model only for the new, and findings read off the loop's tension.
- A walk asks how a thing feels and looks like any other question. The world answers from what the design states, such as a chop's five seconds or a jump's timings held to the feel standards' numbers, and later from the build's own frames and timings. A playtest checks the walk's answers on feel, the way a planted gap checks the rest.
- Real-time play needs the game's state from the engine, since perception from pixels is too slow.

### Later Uses

- A player who has learned the game walks a new feature beside a new player, so whether the feature is understood by both is measured.
- The same player system runs the game's own characters, trained on what simulated players did.

### Next

- A fact tied to what matters most weighs more, since the goal's fact slipped off the mind every other step in the calibration walk and came back only on a cue.
- A question whose answer stands among the facts on the mind closes, since the calibration walk asked a log's yield again with the answer on its mind.
- The Walk Tally counts the facts stored and recalled, and names a fact that cycles on and off the mind.
- A default walk runs with no persona and no context, as the test run did.
- The runner takes any model behind one interface: a local model on the director's machine, a stand-in here.
- The Thought Walk is rewritten around the loop, and the player may grow into a module or a tool of its own.
- Personas as systems of their own, with their spec and layers.
- Emotion as a result of the struggle in the trace, such as frustration from failed searches and boredom from repetition, driven by the psychology module's findings.
- The proof from the director's project, folded in as lessons.
