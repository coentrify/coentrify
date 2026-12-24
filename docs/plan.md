# Plan

The work toward 0.10.5.

## Proof On A Real Game

- One of the director's games runs on 0.9.5, and every time the director has to step in is counted, with its cause.
- [Studio](https://github.com/coentrify/studio), where the director judges what was made, grows in a repository of its own, as a second project that runs on coentrify. The Proof Ladder names Studio as an option, and coentrify recommends Studio once it is stable.
- The rules new in 0.9.2 and 0.9.3 are watched on it: whether a small ask stays small, and whether the agents judge well what is shared by nature.
- The numbers that are guesses are tuned on it: three right guesses to shown, ten to trusted, one in ten sampled, and twice the normal tries for out of bounds.
- The concept round is run with real sketches, and the scores are tried on a 3D asset.
- A first house package is made from what two of the director's games share.

## To Remind The Director Of

- The merged branches on GitHub are deleted from the director's own computer, since a cloud session is refused. The director is reminded at the start of the next session, or once an agent runs on that computer. The branches are the ones `git for-each-ref --merged=origin/main` names, main left out. Six old ones that git cannot confirm are looked at after.

## Checks The Filings Ask For

- A bug's branch that adds a new asset, a new component or a page of its kind is refused, with the hint to give the new thing a ticket.
- The landing script names a long check run under way on another branch before it lands one.
- A joint landing of two stories is walked through the landing script, which squashes one branch into one commit.
- A base script ranks the files by how often they changed times how long the checks they picked ran.
- Starting one more builder is refused while two branches wait to land, with a way to set a branch aside.
- Room is tried on a Mac: what `memory_pressure`, `top` and `ioreg` print there, and whether a quarter of the memory and five minutes away are the right numbers.

## The Thought Walk

The thought walk's parts still to build, carried from 0.9.3.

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
- Memory by ACT-R strength, walked 30 steps on the lure design, lost six facts five times each and none more, against eight facts lost up to seven times by the old count, with about as many facts leaving and coming back. One walk each, so the gain is inconclusive.
- Reflection, walked 20 steps on the lure design, gave five beliefs, and the tally's Misconceptions found three the design contradicts. Two hold: a fork's signpost the player never read, and a minimap that shows the harbor only once seen. One is loose, a belief in signs over minimap markers held against a minimap that shows the player.

### Dream Walking

Dream walking, `--dream <seed>`, calibrated on a lighthouse seed: the third walk fulfilled four hopes, delayed four and twisted three, brought the seed's threads in by its second step, and widened past the cottage.

- A survival seed, a fire to keep through a frozen night, drifted into a mystery: the player left the fire for ten steps and it never faded, so a fact that runs on its own now keeps running, and the judge is told the flavors. The second survival walk held the pressure, low coals and wet wood and a pack closing in, with three hopes fulfilled, one delayed and seven twisted, at the edge of the balance and fit for a tense night.
- As personas, the Lore Hunter's walk balanced at five fulfilled, six delayed and one twisted. The Racer still chased the journal in a cozy mystery, a seed with no race in it, which reads as a fit of seed and player, never a fault of the walk.
- The loop runs: the survival design, walked as a made world, gave 17 open ends through the tally's `--ends`, and a dream from it answered the pack's size and the ledge's ridge in play. Code closed only 2 of the 17 by half their words, so the judge now names the threads its pick closes.
- With the judge closing, a ten-step dream from the same design closed 9 of the 17, such as the pack's distance at eighty paces and the ridge crest past the ledge. Two closings were loose: a far howl taken for the pack's distance, and the smothered fire closed with no smothering in the outcome. The judge fulfilled one hope in ten, under the quarter, once in one walk.
- With the merge and the quote, the walk's 17 ends became 11, three repeats merged and three choices left out, and a ten-step dream closed 8, each with its words. Five closings answer outright, such as five branches and no other wood. Three answer in part, such as a sketched line for the climb's height, so a quote makes a loose closing visible without stopping it.
- With the ends merged by a model, 17 became 8, and with the judge asked for full answers alone, a ten-step dream closed 3. One answers outright, a wounded hare for the prey on the pass, and two still close on a part, such as dry branches found for whether wet ones dry, so one walk settles nothing on the prompt.

### What Others Built

Systems that cover parts of the player, and what to take from each, most valuable first.

- Grammar-constrained output, as llama.cpp and Outlines force it, keeps a tiny model on format on every call.
- A filter for a surprise that matters to nothing, the noisy screen that keeps surprising, waits on a walk that shows one: none of 31 surprises across four walks did, and word overlap with the questions took a pack's paws for noise, so the filter is a judgment for the reading's own call.
- The learning slope across skill levels, as PlayCraft measures it, waits on a veteran player beside a new one (Later Uses), since the Walk Tally reads it within one walk.
- Personas checked against real players' traces before their differences count, as in the work on procedural personas.
- The walk is ahead of all of these in one way: memory in code, the model only for the new, and findings read off the loop's tension.
- A walk asks how a thing feels and looks like any other question. The world answers from what the design states, such as a chop's five seconds or a jump's timings held to the feel standards' numbers, and later from the build's own frames and timings. A playtest checks the walk's answers on feel, the way a planted gap checks the rest.
- Real-time play needs the game's state from the engine, since perception from pixels is too slow.

### Later Uses

- A player who has learned the game walks a new feature beside a new player, so whether the feature is understood by both is measured.
- The same player system runs the game's own characters, trained on what simulated players did.

### On A Build

- The walk in phases is tried on a real product: how many walks a memory needs before it says more than one player's luck, and whether the memory should forget what a person would between two sittings.
- A base script for a walk through the screen, with a small adapter per product: the turns, the journal and the refusal of a report without its two closing answers. One project has such a player, and its shape is taken from there once a planted gap has been found with it.
- The walk plays the build through the screen and the product's own inputs.
- A run leaves a recording, the player's reasoning as its captions, to watch as a playtest.
- The report scores enjoyment, challenge and difficulty out of 10, each with its reasons.

### Next

- The director's feedback from using the walk, filed as usual.
