# Plan

The work toward 0.8.6.

## Checks A Change Reaches

#422: a tests standard so builders working at once stop waiting on slow checks, taken whole.

- The pyramid and the lowest level stand in the standards already, and the new standard links them.
- Check once: a check never runs another check's cases inside its own, and a copy is removed with the check that holds its fact named.
- Run what the change reaches: a picker script lists the checks a change's files reach by the reference graph of each check's start files, the nearest checks where none stands near, and the whole-product checks for a file everything rests on.
- A rebase: a pass recorded on one tree holds on another when the difference between them picks no run of that check, so a rebase reruns only what main's new change reaches, which changes the rerun after a rebase in Parallel Agents.
- The full run: every check on main's last commit on a schedule of its own, a failure filed as a bug once.
- The standards touched: Test Design: Every Case Earns Its Run, Building A Ticket, Parallel Agents.
- Checks: the picker on a fixture with a planted file change, a registry test that fails on a check the picker cannot name, and the full run filing one bug for a stand-in failing check, never a second.

## The Thought Walk

The rest of #403, carried from 0.8.5.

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

### Dream Walking

Dream walking, `--dream <seed>`, calibrated on a lighthouse seed: the third walk fulfilled four hopes, delayed four and twisted three, brought the seed's threads in by its second step, and widened past the cottage.

- A survival seed, a fire to keep through a frozen night, drifted into a mystery: the player left the fire for ten steps and it never faded, so a fact that runs on its own now keeps running, and the judge is told the flavors. The second survival walk held the pressure, low coals and wet wood and a pack closing in, with three hopes fulfilled, one delayed and seven twisted, at the edge of the balance and fit for a tense night.
- As personas, the Lore Hunter's walk balanced at five fulfilled, six delayed and one twisted. The Racer still chased the journal in a cozy mystery, a seed with no race in it, which reads as a fit of seed and player, never a fault of the walk.
- A dreamed design walked on a made world, or compiled by the World Graph, closes the loop from a dream to a design.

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

- The proof from the director's project, folded in as lessons.
