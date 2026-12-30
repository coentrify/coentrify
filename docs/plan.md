# Plan

What stands next, toward 0.12.6.

## The Psychology Sweep

The director asked to deepen the psychology module on the current supply of standards, and to weigh each mechanic for what it does to the player. A good idea whose example is bad stays, without the example.

- Each page is asked which finding it rests on. A finding the module lacks is looked up at its source, with what speaks against it.
- A mechanic is weighed by [Weighing A Mechanic](../standards/gamedev/weighing-a-mechanic.md), and one that works by a trick is mended by the [Values](../standards/gamedev/game-design-laws-values.md) laws.

### What Pulls At The Player

Pacing, chance, dying and losing things, time away and achievements are done and wait for the director's look, before the next part starts. Launch Strategy waits on a call of the director's: whether nothing for a limited time holds for a launch discount too.

### How It Feels

- The pages on jumping, aiming, driving and combat link no finding.
- [The Sense Of Agency](../standards/psychology/the-sense-of-agency.md) says that people notice a hit that landed by itself, even while they do well. Aim help and [Hidden Mercy](../standards/gamedev/game-design-patterns.md#hidden-mercy) are held against it.

### The Other Flavors

- These flavor pages link no finding: conventions, era, maker presence, morality, naming, opening, reveal, story delivery, story structure, the secret and tone.
- A page that rests on craft alone says so.

### The Interface

- The UI pages on what a user sees and understands are asked the same. The technical ones stay as they are.

## The Flow

- The studio as a page in each project's wiki, from its concepts on: the first entry of the studio's list, answered by a tap or in words.
- One project moves to the flow first. What it teaches changes the flow, and once it holds, the pages on epics, stories, lists, refinement and acceptance go.

## To Build From Real Projects

- [Studio](https://github.com/coentrify/studio), where the director judges what was made, grows in a repository of its own, as a second project that runs on coentrify. The Proof Ladder names Studio as an option, and coentrify recommends Studio once it is stable.
- A first house package is made from what two of the director's games share.

## Checks The Filings Ask For

- A base script reads the attack and the loudness of each interface sound ([524](https://github.com/coentrify/coentrify/issues/524)).
- A bug's branch that adds a new asset, a new component or a page of its kind is refused, with the hint to give the new thing a ticket.
- The landing script names a long check run under way on another branch before it lands one.
- A base script ranks the files by how often they changed times how long the checks they picked ran.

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

- The journal of a walk through the screen is refused where it holds stumbles and no line on fun, and its tally sets the turns lost beside the fun ([The Thought Walk: Fun](../standards/tests/the-thought-walk-fun.md)).
- A base script for a walk through the screen, with a small adapter per product: the turns, the journal and the refusal of a report without its two closing answers. One project has such a player, and its shape is taken from there once a planted gap has been found with it.
- The walk plays the build through the screen and the product's own inputs.
- A run leaves a recording, the player's reasoning as its captions, to watch as a playtest.
- The report scores enjoyment, challenge and difficulty out of 10, each with its reasons.

### Next

- The director's feedback from using the walk, filed as usual.
