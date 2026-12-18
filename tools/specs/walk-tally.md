# Walk Tally

The base script that reads the trace of a thought walk and prints its findings, and its spec ([The Thought Walk: Findings](../../standards/tests/the-thought-walk-findings.md)). The walk's steps are the model's judgment, and the counts and the findings are code.

## Parts

- The Base Script - where a project runs it
- The Trace - one step of the loop per line
- What It Does - the tension and the findings
- The Check - the cases

## The Base Script

- `tools/scripts/walk-tally.mjs` in the installed package runs as `node node_modules/coentrify/src/tools/scripts/walk-tally.mjs <trace.jsonl>`. An update brings every change to the script.
- `--design <file> --model <command>` traces each open question to the design, with a model as a shell command, as for the Thought Walk.
- `--ends <design>` writes the walk's gaps into a dreamed design's Open Ends.
- `--aloud` adds the walk in the player's own words after the findings.
- Another stack builds the tally from this spec, and a project that needs one of its own marks `walk-tally` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## The Trace

- A trace is a JSON Lines file, one step per line, as the Thought Walk writes it.
- A step holds its number, its action and its result, its persona as text or null when it names one, and lists of text for the questions open after it, the ones it forgot, the parts left undefined, and the facts it stored and recalled.
- A last line that stops the walk holds its number, the reason in `done` and the questions still open.

## What It Does

- A line out of that shape refuses with exit 1, naming the line, the fault and The Thought Walk: Findings.
- A trace in shape prints its findings as markdown and exits 0, since a finding is a judgment for the project, never a failure.
- The first line counts the steps and names the ending: the game's end, the reason of a last line, or the step limit, and then the persona the walk took on, if any.
- The tension lists the number of questions open after each step, and Feelings lists each step's feeling.
- Distraction counts the distracted steps against all steps and lists each with what its action served over what mattered, and Dropped lists each question that once mattered most and was forgotten.
- A heading per kind of finding lists each one with its step: Unanswered, Stalled, Forgotten, Concerns, Surprises, Undefined and Repeated.
- Memory counts the facts that left the mind for long-term memory and the ones that came back by recall, and names each fact that left the mind five times or more, one the player keeps losing and a candidate to keep in view, since two facts learned a step against a cap of eight cycle most facts off the mind a few times.
- Struggle names the step where frustration and boredom each peaked, and lists each question the player gave up with its step, a part the player could not steer.
- Learning, in a walk of four steps or more, counts the questions answered and the habits run in the first half of the steps against the last half, the middle step of an odd walk left out, and says whether the player answers more, fewer or as many as the walk goes on.
- Beliefs lists each belief the player formed with its step.
- Skills counts the steps a habit ran against all steps, and lists each with its action and its skill, naming a habit that missed its known result as one kept past its use.
- Dreams, in a dream walk, counts the outcomes dreamed and the hopes the judge fulfilled, delayed, twisted and left aside, lists each step with its kind and reason, and names a judge that fulfilled more than half the hopes as one that grants every wish, and one that fulfilled fewer than a quarter as one that withholds every payoff. Dreams also counts the owed threads the judge closed, and lists each with its step and the words that closed it.
- Given `--aloud`, a Think-Aloud heading follows the findings with a paragraph a step in the player's words: what matters most, the question, the act as a habit or a pick with what it expected, the worry, what it saw, learned and felt, and each question it gave up. Each line closes as a sentence, its own question mark kept, and a clause inside a sentence opens in lower case unless it opens with a word such as I.
- A question is stalled once it stays open for `--stall` steps, 5 unless given.
- An act counts as one act whatever its case and spacing, and is repeated past its limit at more than `--max-repeats` times, 10 unless given.
- Given the design and a model, each question left unanswered or stalled is traced: the model names the phrase of the design that gives the player a way to find the answer in the game, and code checks that one line of the design holds the phrase.
- Given the design and a model, each belief is weighed against the design: the model names it backed, contradicted or open with the phrase that settles it, and a belief contradicted at a phrase one line of the design holds is listed under Misconceptions with the phrase.
- A fact the design keeps and shows the player nowhere, such as a time with no clock on screen, gives no way, and its question stays a finding.
- A question about the player's own choice asks for no fact, so the trace names it a choice, and it stays a finding and joins no Open Ends.
- The trace takes a model stronger than the walk's, since the cheapest one misread a slot shown empty as no answer.
- A question the design answers moves to Missed By The World with its phrase, a miss of the walk's world such as a graph compiled without a value, and out of Unanswered and Stalled.
- Given `--ends`, each part left undefined and each question still unanswered after the trace joins the design's Open Ends, once each, an end that says the same as one under Open Ends or as an earlier one left out, and given a model, an end it names as asking the same in other words as a lower-numbered one left out too, at the end of that list or in a new Open Ends section at the end of the design, and the tally prints how many it added.
- A missing trace, a missing design for `--ends`, an unknown flag, a limit under 1, or a design without a model or a model without a design refuses with exit 2 and the usage.

## The Check

- The tension of two steps with one and two open questions reads `1 2`, and a win is named as the ending.
- The calibration: a question still open at the end is unanswered, and one answered on the way is not.
- A question open for six steps is stalled at the limit of 5, and within a given limit of 6.
- A forgotten question, a concern, a surprise and an undefined part are each listed with their step.
- "Chop a tree" and "chop  a tree" are one act, past a limit of 3 at four times, and within the limit of 10.
- Six facts stored and three recalled are counted under Memory, and a fact stored five times, case and spacing aside, is one the player keeps losing, while one stored once is not.
- A trace with no fact stored or recalled has no Memory heading, and a stored list that is no list of text refuses.
- A trace whose frustration reads 1, 1.7 and 0.8 peaks at 1.7 at step 2, a question given up at step 3 is listed under Struggle, and a trace with no feeling and nothing given up has no Struggle heading.
- Two habit steps of three are counted and listed under Skills with their action and skill, the one that missed named as kept past its use, and a trace with no habit run has no Skills heading.
- A dream walk of three outcomes dreamed counts one hope of each kind under Dreams, a step with no outcome uncounted, one of two fulfilled is no judge that grants every wish while two of three is, one of four fulfilled is no judge that withholds every payoff while one of five is, and a trace with no dream has no Dreams heading. Two threads closed at two steps are counted and listed with their steps and their words, a closing with no thread or no words is left out, and a dream that closed none has no count of closed threads.
- The feelings of two steps are listed with their steps, and a step without one is left out.
- Four steps answering one, none, two and one question, with a habit at the last, read the first two steps at one answer and no habit against the last two at three and one, so more, a walk answering fewer later reads fewer, and one answering the same reads as many, the middle of five steps left out, and three steps have no Learning heading.
- With `--aloud` after `--stall 6`, a pick and a habit each read as a paragraph in the player's words, an expectation and a feeling in lower case, a question mark kept and a result closed with a period, and a run without the flag has no Think-Aloud heading.
- One distracted step of three is counted and listed, and a dropped question is named with its step.
- A last line with `done` names the ending and keeps its questions unanswered.
- A walk as The Explorer reads `walked as The Explorer.` at the end of its first line, a persona of null names none, and a persona that is no text refuses.
- A step without a result, an open list that is no list, a line that is no JSON and a step numbered 0 each refuse, naming the line.
- A limit of 0 and an unknown flag refuse with exit 2.
- Given the design, an open question the design answers is a miss of the world, and one it does not stays a finding.
- A design without a model, or a model without a design, refuses with exit 2.
- Three beliefs at two steps are listed with their steps, a belief contradicted at a phrase the design holds is a misconception, one backed and one contradicted at a phrase the design lacks are not, a trace with no belief has no Beliefs heading, and a beliefs field that is no list refuses, naming it.
- With `--ends`, an undefined part and an unanswered question join the design's Open Ends, a second run adds none, and a missing design refuses with exit 2.
- A question the trace names a choice stays under Unanswered and joins no Open Ends, while a question beside it does.
- Given a model, of four ends numbered with one listed first, the new ones it names as repeating a lower number are left out, a pairing upward or past the list drops nothing, and a single end asks no model.
- A run with a design, a model and `--ends` writes one of two ends the model pairs.
- An open end joins the end of an Open Ends list that stands before another section, and one already listed in another case is not added.
- Of how far off the wolves are and how far off the paws are, one joins, and the paws join no list that holds the wolves, while a fact under The World that says the same holds nothing back.
