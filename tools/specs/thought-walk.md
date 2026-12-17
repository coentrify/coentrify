# Thought Walk

The base script that runs a thought walk, a player who knows nothing walking a game's design in baby steps, and its spec ([The Thought Walk](../../standards/tests/the-thought-walk.md)).

## Parts

- The Base Script - where a project runs it
- The Memory - held in code, briefed fresh every step
- A Step - the question, the options, the pick, the world and the reading
- The Check - the cases

## The Base Script

- `tools/scripts/thought-walk.mjs` in the installed package runs as `node node_modules/coentrify/src/tools/scripts/thought-walk.mjs --design <file> --model <command> --trace <file>`, with `--design` once per file of the design.
- A model is a shell command that reads its prompt on standard input and prints its reply, so a project names its own, such as a small local model's runner.
- `--world <graph.json>` walks a world graph of one part, a module or a feature, in place of the design, its looks and moves read by code ([World Graph](world-graph.md)).
- `--world-model` gives the world a model of its own, the player's unless given.
- `--steps` limits the walk, 40 unless given, and `--cap` the questions on the mind, 4 unless given.
- Another stack builds the walk from this spec, and a project that needs one of its own marks `thought-walk` as `customized` under `checks` in `coentrify.json`.
- The cases under The Check run against the base script in coentrify's own tests, with a scripted fake model.

## The Memory

- Code holds the facts the player learned, the questions on its mind and what just happened.
- Every prompt is built fresh from that memory alone.
- The questions on the mind and the options stand numbered, and a reply that names a number points at that item.
- A new question joins the end of the list, and a question the same as one on the list is not added again.
- Each question keeps the step it was last touched: asked, chased, named as mattering most or added. Within a step, mattering counts last, then chasing, then a new question.
- Past the cap, the question touched least recently is forgotten, the first on the list among equals.
- The pick names whether its action brings the player closer to what matters most, a step on the way included, and a step whose action is a side trip from what matters is marked distracted, and a forgotten question that once mattered most is marked dropped.

## A Step

- The first step starts the game, and the world describes the opening.
- Every later step asks the player for the question that matters most, by number or none, and the one question it most wants to chase, up to three options, and the pick with what it expects and any concern, the word none read as no concern.
- The world from the design, briefed with the design and the last twelve steps of the walk, answers the action with what the player perceives and nothing the design leaves out, with a line for each part the design leaves open and a line for the game's end.
- The player reads the result into the facts it learned, the questions it answered by number, at most two new questions, how it makes the player feel and whether it was surprised.
- A question the step pursued stays on the mind until it is answered.
- Each step is a line of the trace, written as it goes, and printed in short.
- The walk ends at the game's end, at the step limit, or with a last line when the player has no question or no option left.
- A model command that fails stops the walk with exit 1, and bad arguments refuse with exit 2 and the usage.

## The Check

- A walk starts the game, writes a line per step, and ends at the game's end.
- A fact learned at an earlier step stands in a later step's prompt, and not in one before it.
- The questions on the mind stay under the cap, and the one touched least recently is forgotten.
- A step that chases something other than what matters most is distracted, and the opening step is not.
- A step that chases another question by an action on the way to what matters most is not distracted.
- A question that keeps mattering is kept past the cap, and one named once and then left alone is dropped.
- The world's undefined part, the concern, the feeling and the surprise land in the trace.
- A pick names its option by number, and an answer by number closes the first question on the mind.
- A concern of none is no concern, and the step limit ends the walk.
- A player with no option left stops the walk, and the last line names why.
- A missing model refuses with exit 2, a cap of 0 refuses with exit 2, and a failing model command stops the walk with exit 1.
