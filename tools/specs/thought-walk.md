# Thought Walk

The base script that runs a thought walk, a player who knows nothing walking a game's design in baby steps, and its spec ([The Thought Walk](../../standards/tests/the-thought-walk.md)).

## Parts

- The Base Script - where a project runs it
- The Memory - held in code, briefed fresh every step
- A Step - the question, the options, the pick, the world and the reading
- Skills - an action confirmed twice, run with no model call
- Struggle - frustration, boredom and a question given up
- A Persona - flavor picks for what to chase
- Dream Walking - a world dreamed from a seed, each outcome judged for the long run
- The Check - the cases

## The Base Script

- `tools/scripts/thought-walk.mjs` in the installed package runs as `node node_modules/coentrify/src/tools/scripts/thought-walk.mjs --design <file> --model <command> --trace <file>`, with `--design` once per file of the design.
- The script keeps the flags and the trace, and its parts stand in `tools/scripts/thought-walk/`, a file each: the loop, the memory, the struggle, the skills, a persona, the prompts, the world, the model and the words.
- A model is a shell command that reads its prompt on standard input and prints its reply, so a project names its own, such as a small local model's runner.
- `--world <graph.json>` walks a world graph of one part, a module or a feature, in place of the design, its looks and moves read by code ([World Graph](world-graph.md)).
- `--world-model` gives the world a model of its own, the player's unless given.
- `--steps` limits the walk, 40 unless given, `--cap` the questions on the mind, 4 unless given, and `--facts` the facts on the mind, 8 unless given.
- `--dream <seed.md> --dreamed <file>` dreams the world from a seed in place of the design, and writes it to the dreamed file as a draft design ([The Thought Walk: Dream Walking](../../standards/tests/the-thought-walk-dream-walking.md)).
- `--persona <file>` walks as a persona ([The Thought Walk: Personas](../../standards/tests/the-thought-walk-personas.md)).
- Another stack builds the walk from this spec, and a project that needs one of its own marks `thought-walk` as `customized` under `checks` in `coentrify.json`.
- The cases under The Check run against the base script in coentrify's own tests, with a scripted fake model.

## The Memory

- Code holds the facts on the player's mind, the facts in its long-term memory, the questions on its mind and what just happened.
- Every prompt is built fresh from that memory alone.
- The questions on the mind and the options stand numbered, and a reply that names a number points at that item.
- A new question joins the end of the list, and a question the same as one on the list is not added again.
- Each question keeps the step it was last touched: asked, chased, named as mattering most or added. Within a step, mattering counts last, then chasing, then a new question.
- Each question keeps its stakes, the steps it was named as mattering most, counted up to three.
- Past the cap, the question least fresh is forgotten, the first on the list among equals: its step last touched plus two steps for each stake.
- Each fact keeps the step it was last touched and its uses, a step each: learned at a step, it gets one use, plus one when the step answered a question, plus one when the step surprised the player.
- A fact's strength at a step is ACT-R's base level, the natural log of the sum over its uses of the use's age in steps, counting the step itself as one, to the power of minus 0.5.
- Past the facts' cap, the weakest fact moves to long-term memory, the first on the list among equals, and a fact touched at the step stays, since what the player just learned or recalled is in focus.
- A fact or a question says the same as another when the two hold the same words, or when at least six in ten of the shorter's words, two or more, stand in the longer.
- A fact learned that says the same as one on the mind touches that one and adds its uses, never a copy, and one that says the same as a long-term fact brings that one back onto the mind with the new uses added.
- A recalled fact gains a use at the step, since a memory recalled grows stronger.
- Before each step, code recalls onto the mind up to three long-term facts that share a word with the questions on the mind or the last result, the most words shared first, then the strongest.
- A fact that shares two words with what matters most at a step is touched and gains a use at the step, rehearsed with the goal.
- A word is shared in its single form, `ferries` as `ferry`, `leaves` as `leave` and `reaching` as `reach`, and a common word, such as `the`, `what` or `now`, or one of two letters, shares nothing, while a number shares at any length.
- When the player chases a question other than what matters most, a call of its own, told only what matters most and the action, judges whether the action helps with what matters, a step on the way included, such as a move toward a thing or a search where it may be.
- A step whose action is a side trip from what matters is marked distracted, and a forgotten question that once mattered most is marked dropped.

## A Step

- The first step starts the game, and the world describes the opening.
- Every later step asks the player for the question that matters most, by number or none, the one question it most wants to chase, a question a fact it knows already answers, by number or none, up to three options, and the pick with what it expects and any concern, the word none read as no concern.
- The world from the design, briefed with the design and the last twelve steps of the walk, answers the action with what the player perceives and nothing the design leaves out, with a line for each part the design leaves open and a line for the game's end.
- A move along a way toward the next place the design names arrives there where the design leaves the distance open, and names the distance open, so a walk never stalls on a way of no length.
- Each line of the trace names the facts recalled before the step, the facts moved to long-term memory in it, and the facts on the mind after it in `mind`.
- The player reads the result into the facts it learned, the questions it answered by number, at most two new questions, how it makes the player feel and whether it was surprised.
- A question the step pursued stays on the mind until it is answered.
- A question a known fact already answers closes, apart from the one chased and the one that matters most, and the trace names it settled.
- Each step is a line of the trace, written as it goes, and printed in short.
- The walk ends at the game's end, at the step limit, or with a last line when the player has no question or no option left.
- A model command that fails stops the walk with exit 1, and bad arguments refuse with exit 2 and the usage.

## Skills

- A move works on a step that answered a question and surprised no one, and a working move is noted with its result, one win.
- A working move alike to a skill's action, the same first word and one more word in common, with a result alike to the skill's, wins once more, and a skill of two wins or more is confirmed.
- A step whose move before was alike to a confirmed skill's action, and whose options hold one alike to it, runs that option as a habit, the skill with the most wins first, with no pick, expecting the skill's result and naming no concern.
- A habit's step is judged for what matters like any other, and the trace names the skill's action in `skill`, or null, and whether its result missed the skill's in `missed`.
- Only a deliberate pick wins, so a habit never feeds itself.
- A habit misses when its result is not alike to its skill's, or when its step gives a question up, and a miss loses a win, so a habit that stops working falls back to a pick.

## Struggle

- A step fails when it chased a question and the reading answered none alike, which builds frustration.
- A try is fruitless when its result is alike to an earlier result, and fruitless tries count together for questions alike or sharing two words.
- After a step, frustration is seven tenths of the step before's, rounded to a tenth, plus one for a failed step, and an answer halves it, rounded to a tenth.
- A question at four fruitless tries is given up: it leaves the mind and its tries, and the trace names it in `gaveUp`.
- An answer clears the tries of a question alike only on a step whose result is new.
- An answer to a question clears the tries of every question alike.
- Boredom is seven tenths of the step before's, plus one for a result alike to any earlier result.
- A feeling of 1.5 or more is told in every brief of the step, after what just happened: frustrated, since the recent tries answered nothing, or bored, since what the player sees keeps repeating.
- Each line of the trace names `frustration` and `boredom`.

## A Persona

- A persona's name is its page's `#` title, and each list item is a pick, named with the `##` layer heading above it in brackets, a link kept as its text alone.
- A persona with no title, no pick or more than eight picks refuses with exit 2.
- With a persona, a call of its own picks the question to chase, after the step's first call names what matters most, and the picks stand in that call as the player's taste and in no other prompt.
- The taste can pull the player toward a thing it perceived that no question on its mind asks about yet, as a new question.
- Each line of the trace names the persona in `persona`, or null.

## Dream Walking

- A seed's name is its page's `#` title, and its keywords, limits and flavors are the list items under the `##` headings Keywords, Limits and Flavors, a link kept as its text alone, and any other heading's items left out.
- A seed with no title or no keyword refuses with exit 2, and so does a dream with no dreamed file, or a dream beside a design or a world graph.
- The world model offers up to three outcomes for each action, the start included, each a line `OUTCOME: <what the player perceives> | <a fact> | <a fact>`, told the seed, every fact the world holds and the walk so far, and that a fact that runs on its own keeps running while the player acts elsewhere, every outcome showing where it now stands.
- A judge, the world model, picks one, told the seed's limits and flavors, the player's hopes, how the player feels and the outcomes, and names whether it fulfills, delays or twists a hope, and why.
- A keyword of the seed is owed until a fact of the world holds half its words or more, and the dream and the judge are told the owed keywords as threads the game owes the player.
- The judge sees the owed threads numbered, and names each one its pick answers in full, never in part or by a hint, in a line `CLOSES: <number> | <the words of the outcome that answer it>`, and a thread it names is owed no more once the picked outcome holds those words, since whether a fact answers a long question is a judgment that half of its words misses.
- The judge is told its latest six kinds of pick, so a run of granted wishes shows, and that a gap that never closes turns to frustration, so a payoff is due after a run of twists and delays.
- A pick that names no outcome takes the first, and a dream with no outcome finds nothing.
- The facts of the picked outcome join the world, each that says the same as a known fact, or as an earlier one of the outcome, left out.
- The reading of a dream walk asks for a HOPE line, and code keeps the latest four.
- Every fifth step, the reading also asks for at most two BELIEF lines, what the player now believes about how the game works.
- A belief joins the facts as one learned at its step, and the trace names the step's beliefs in `beliefs`, apart from `learned`, an empty list at any other step.
- Each line of the trace names the hope in `hope`, and the outcomes, the pick, the hope's kind, the reason, the facts added and the threads closed in `dream`, both null outside a dream walk.
- At the end, the dreamed file holds the seed's title, its keywords, limits and flavors as lists, every fact the world holds under The World, and under Open Ends each keyword the world does not hold yet, each open end of the seed no fact closes yet, and each question the player left open.
- A dreamed design is a seed: its facts under The World are the world a dream starts from, and its Open Ends are threads the world owes until a fact holds half an end's words or the judge names one closed.

## The Check

- A walk starts the game, writes a line per step, and ends at the game's end.
- A fact learned at an earlier step stands in a later step's prompt, and not in one before it.
- The questions on the mind stay under the cap, and the one touched least recently is forgotten among questions without stakes.
- A question with two stakes outlasts an aside touched a step after it, and one with three stakes touched long before the asides is forgotten as with five.
- A step that chases something other than what matters most is distracted, and the opening step is not.
- A fact used once at its step has a strength of 0, twice ln 2, and once three steps back ln 0.5, and a fact learned again or rehearsed adds its use.
- Past the facts' cap, the weakest fact moves to long-term memory, and a fact of two uses stays while a fresher fact of one goes.
- A fact recalled at the fourth step is touched at the fourth and gains a use there, and grows stronger.
- Recall brings back the long-term facts that share the most words with the cue, `ferries` with `ferry` included, and a cue of common words alone brings back none.
- A fact touched at the latest step stays on the mind while a stronger, older one moves out.
- A fact that shares words with what matters most stays on the mind past a fresher one, and without what matters it moves out first.
- A question named settled leaves the mind, and one named settled while the player chases it stays.
- Two facts of a southern beach with tide pools say the same, two facts of a ferry's time and a deadline do not, and `fact 1` and `fact 2` do not.
- A fact learned that says the same as a long-term one brings the long-term one back, its own words, and adds no copy.
- The trace's `mind` holds the facts on the mind after each step, never more than the cap.
- With `--facts 2`, the first fact moves to long-term memory at the third step, the trace names it stored, and a question about it recalls it at the fourth, where it stands in the prompt again.
- A step that chases another question by an action on the way to what matters most is not distracted.
- A question that keeps mattering is kept past the cap, and one named once and then left alone is dropped two steps later than one with no stake.
- The world from the design is told that a move toward the next named place arrives there where the design leaves the distance open.
- Every option prompt asks for one action done once, never a batch of repeats, and the world from the design is told that an action asking for many repeats plays only its first.
- The world's undefined part, the concern, the feeling and the surprise land in the trace.
- A pick names its option by number, and an answer by number closes the first question on the mind.
- A concern of none is no concern, and the step limit ends the walk.
- A player with no option left stops the walk, and the last line names why.
- A chop whose tree falls is a skill of one win, a second chop worded otherwise with a result alike confirms it, and a chop that surprised, or a chop with another result, does not.
- A confirmed chop runs as a habit after a chop, with the option that chops, and never after a walk, nor with an option that inspects a stump of a tree.
- A habit that missed loses a win, and one that held wins nothing.
- A habit runs the option alike to its skill wherever it stands among the options, never the first by default.
- A twelve-step walk whose habit starts at step 6 gives its question up at step 9, which misses, runs no habit at steps 10 and 11, and runs it again at 12.
- A walk whose answers fall on its third and fifth steps confirms the move after its fifth, and its sixth step runs it as a habit with no pick prompt, the trace naming the skill and no miss.
- Four unanswered tries of `where is the raft?` and its rephrasings, each finding a new place, build frustration of 1, 1.7, 2.2 and 2.5, and give nothing up.
- Four tries at a locked shed asked about four ways, sharing two words and not alike, each met by the same padlock, give the first question up at the fourth, though two of them were answered.
- An answer clears three tries at `where is the raft?` on a new result, and keeps them on a result seen before.
- Frustration of 2.2 answered halves to 0.8, and an answer clears the tries of a question alike.
- A result alike to an earlier one builds boredom from 1 to 1.7, and a new one fades it to 0.7.
- A frustration of 1.4 is not told, a boredom of 1.5 is, and a walk that fails the same question with the same result tells the player both feelings from its fourth step and gives the question up at its fifth.
- `# The Explorer` with a linked Make-Believe under Kind Of Play and Open World under World Structure reads as The Explorer, with `Make-Believe (Kind Of Play)` and `Open World (World Structure)`.
- A walk as that persona puts its picks in a chase prompt at every step after the first and in no other, the first call carrying no taste, chases the question that chase prompt names, and every line names The Explorer, while a walk with no persona puts no taste in any prompt and names null.
- The judge of whether a step is on the way is told what matters most and the action, never the chased question or the expectation, an answer of no marks the step distracted, and the pick prompt asks no aim.
- A persona with no title, one with no pick and one of nine picks each refuse with exit 2.
- A missing model refuses with exit 2, a cap of 0 refuses with exit 2, and a failing model command stops the walk with exit 1.
- A seed reads its name, keywords, limits and flavors, and leaves out the items of any other heading.
- A dream walk answers with the outcome the judge picks, asks no world prompt, and names the outcomes, the pick, the hope's kind and why.
- The facts of a picked outcome join the world, a fact that says the same as a known one left out, and the next dream and the dreamed file hold them.
- A dreaming player names a hope at each reading, the judge sees the latest four, the limits and the flavors, the dream is told a fact that runs on its own keeps running, and a walk on a made world asks for no hope.
- Every fifth reading alone asks for beliefs, the first two are kept, held on the mind and named in `beliefs` apart from `learned`, and every other step names none.
- A judge whose pick names no outcome takes the first, and a dream with no outcome finds nothing.
- A keyword is owed until a fact holds half its words, and the dream and the judge name the owed.
- A thread the judge names closed by its number with words of the picked outcome is owed no more and leaves the dreamed file's Open Ends, though no fact holds half its words, a closing with no words or with words the outcome lacks closes nothing, a thread closed twice is listed once, a number past the list closes nothing, and a judge owed nothing is asked for no CLOSES line.
- The judge sees none of its picks at the first step, and its latest six later on.
- A dream with no dreamed file, beside a design, or from a seed with no title or no keyword refuses with exit 2.
- A dream from a dreamed design starts from its world, owes its open ends until a fact closes one, and writes only the ends still open, each once.
