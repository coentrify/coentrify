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

### The Loop Runs

Walks of Last Ferry through the loop runner, with the cheapest Claude model as the stand-in, fourteen steps each.

- The calibration holds in code: the planted walk ends with the time unanswered and stalled, its feelings turning frustrated, and the intact walk never asks the time.
- The world model gave a phone a clock the planted design leaves out, which hid the gap. The world now adds nothing the design leaves out.
- Nearly every step read as distracted, since the chased question was most often a step on the way to what mattered, such as whether the forest path leads to the harbor. The pick now says whether its action brings the player closer to what matters, and only a side trip counts.
- A player asked whether it could fail, waited on the beach and lost in two steps. A walk can test the rules of losing, and a default player that waits says nothing about the rest.
- With the side trip measure, an intact walk of eight steps reads no distraction, where it read six of eight before.
- A walk with fifty tide pools on the beach read no distraction either: the world showed tall rocks alone, and the player with a deadline walked past. A side trip is still to be seen caught in a live walk.
- A step takes about a minute with two walks at once.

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

### The Findings Of The Loop

- A question that stays open with no option left is a missing need.
- An answer given before its question exists is underwhelm.
- Open questions past the cap are overwhelm.
- Uncertainty before an action, such as whether a key talks or hits, is a concern.
- The tension over time reads as curiosity, frustration, boredom or overwhelm, through Curiosity As An Information Gap, Cognitive Load, Flow and Optimal Arousal.
- The steps until a skill compiles measure how fast the game is learned, a skill that breaks measures inconsistency, and the rate of surprises measures predictability.
- A part the player never used is no finding.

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

### The World As A Graph

The world becomes a model to query, the way a game's state is read through an API.

- A walk picks its world: the text of the design by default, a graph of one part, a module or a feature, or the build once it runs.
- A graph is never compiled for a whole game: a small part compiles and reviews reliably, and a person can own its graph.

- The design is compiled once into a graph: places, what is visible from each, the HUD, controls, items, characters and rules, each node citing the line of the design it comes from.
- A look is a lookup in code: the HUD lists what the graph gives it, so a missing clock is a fact and never a model's guess.
- A field the design leaves empty is undefined by code, a finding on the design before any walk runs.
- A model narrates only an act with a consequence, such as chopping a tree, bound by the graph's rules.
- The build later answers the same queries through a debug interface, so the player walks the design and the build alike.
- The player's facts are its own world model, learned as in the research on world models, and the gap between them and the graph is a finding, such as a clock on the HUD the player never noticed.
- The graph stays generic, nodes with properties and visibility, never a catalog of game parts.

Built as the World Graph, with these lessons from compiling Last Ferry with the cheapest model:

- A source copied word for word failed on a real node, so a source stands when one line of the design holds most of its words.
- Places listing their things left the raft and the trees out of reach, so each thing names the place it stands at, and a path leads both ways.
- A list of the parts no player acted on is the unreached part, no finding, so a rule left open shows only when a player tries it.
- A clock with no value made the player loop on what it shows, so a node holds values, a rule changes only a value the graph holds, and ongoing rules run each step.
- On the planted graph, the player searched the menu, the phone and the keys for the time, and nothing was invented.
- A planted walk stopped on the beach, since a look named no path, so a look at a place names where its paths lead.
- Time crawled at a minute a step, so the ongoing rules judge first how long an action takes.
- With no clock on screen, the game's time had no node, so a hidden node holds what the rules need and the player cannot see.
- A summarized source lost the fork, the place where every path meets, so a node with no source is sent back once before it is dropped.
- The calibration holds on the graph: the planted walk hunts the screen for a timer and stops with no option left, its feeling "time pressure mechanic active but time itself hidden", while the intact walk reads 14:08 at its third step.
- A compile left the held item with no value though the design says it starts empty, and the player spent six steps on "the unidentified item". A gap in the graph reads as a gap in the design, so a compile needs a review pass, by a person or a model, before a walk.
- A Sonnet review of a compile gave the held item its empty value, set the minimap rule right, and added the win and the loss.
- The trace asks whether the design gives the player a way to find the answer, never whether the design knows it: the planted design states the start time and shows it nowhere.
- On six traced questions Sonnet was right on all and the cheapest model on four, so the review and the trace take a normal model, once per walk.
- A question that grows from a miss, such as which key reveals the unidentified item, still reads as unanswered.
- The rule changes a review prints include rewordings, which make its list noisy.
- Open: the cost of the ongoing rules call each step, and a state as large as a real game's.

### Later Uses

- A player who has learned the game walks a new feature beside a new player, so whether the feature is understood by both is measured.
- The same player system runs the game's own characters, trained on what simulated players did.

### Next

- A default walk runs with no persona and no context, as the test run did.
- The runner takes any model behind one interface: a local model on the director's machine, a stand-in here.
- The Thought Walk is rewritten around the loop, and the player may grow into a module or a tool of its own.
- Personas as systems of their own, with their spec and layers.
- Emotion as a result of the struggle in the trace, such as frustration from failed searches and boredom from repetition, driven by the psychology module's findings.
- The proof from the director's project, folded in as lessons.
