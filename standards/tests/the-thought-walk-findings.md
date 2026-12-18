# The Thought Walk: Findings

How a thought walk's trace becomes findings: read by code off the loop, then refined like any new work so each answer fits the product. The rest of the walk is in [The Thought Walk](the-thought-walk.md).

## Why

A model is never trusted to count, and a finding answered without refinement can fit the walk and miss the product.

## Parts

- The Trace - one line per step of the loop
- The Findings - read off the loop by the Walk Tally
- The Tension - the questions on the mind over time
- Refinement - a finding is a question for the design, never a fix

## The Trace

- The Thought Walk writes the trace in `docs/records/walks/`, one line per step: the question, the options, the action, the expectation, the concern, the result, the facts learned, the questions answered and asked, the surprise, the questions on the mind after it and the ones forgotten, and the facts stored and recalled.
- A walk that stops before the game ends writes a last line with the reason, such as no option left.

## The Findings

The Walk Tally, a base script in the tools, reads the trace and lists each finding with its step.

- An unanswered question is open at the end, and a stalled one stays open for five steps or more: a need the product may not meet.
- An open question the design answers is a miss of the walk's world, such as a value the graph lost, traced by the Walk Tally to the phrase that answers it and kept apart from the findings on the design.
- A distracted step took an action for something other than what mattered most, and the share of distracted steps measures how much the world pulls the player aside.
- A dropped question once mattered most and was forgotten, such as a main quest the player stopped carrying.
- A forgotten question fell past the cap: an overload.
- A concern stands before an action, such as whether a key talks to a person or hits them.
- A surprise is a result that broke what the player expected.
- An undefined part is one the design leaves open, and is a finding on the design itself.
- A misconception is a belief the player formed that the design contradicts, such as an operator a saw never needs.
- An act repeated past ten times is a chore, and a candidate for automation in a loop of its own.
- The learning compares the questions answered and the habits run in the walk's first half against its last, so a player that answers more as it goes learns the game.
- The walk can follow in the player's own words, a paragraph a step, read beside the numbers.

## The Tension

- The tension is the number of questions on the mind after each step.
- A question with a path to its answer reads as curiosity ([Curiosity As An Information Gap](../psychology/curiosity-as-an-information-gap.md)).
- A question with no option left reads as frustration.
- No question on the mind, or the same act again, reads as boredom.
- Questions past the cap read as overload ([Cognitive Load](../psychology/cognitive-load.md)).
- The feeling of each step stands beside the tension in the Walk Tally's report.

## Refinement

Every finding goes through refinement like any other new work, and names what it points at ([The Thought Walk: Signals](the-thought-walk-signals.md)).

## Related

- [The Thought Walk](the-thought-walk.md)
- [The Thought Walk: Signals](the-thought-walk-signals.md)
- [The Thought Walk: The Replay](the-thought-walk-replay.md)
- [Use The Model Only For Judgment Calls](../behavior/general-working-rules.md#use-the-model-only-for-judgment-calls)
