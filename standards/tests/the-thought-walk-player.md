# The Thought Walk: The Player

How the player of a thought walk thinks: one loop of baby steps, a memory held in code, and a small model for each step. The rest of the walk is in [The Thought Walk](the-thought-walk.md).

## Why

A need found by a player who knows nothing fits a newcomer, and a step small enough for a small model makes a walk cheap enough to run often.

## Parts

- The Loop - a question, its options, an action and its result
- The Memory - held in code, capped, briefed fresh every step
- The Model - small, and the project's own choice

## The Loop

- A step starts from what the player knows and names two questions: the one that matters most for what the player is trying to do, and the one the player most wants to chase.
- The two can differ, such as rocks to climb on a beach while a ferry waits, and a step whose action is a side trip from what matters is distracted, while a step on the way is not.
- The player lists up to three options a player has, picks one, and says what it expects and any concern.
- The world answers with only what the player perceives.
- The player reads the result: the facts it learned, the questions it answered, the new questions it has and how the result makes it feel.
- The first step starts the game, and every need after it emerges from the loop, never from a list of needs.
- Every reading carries a feeling, in a few words: a lot of space feels open, twenty attackers feel frightening.
- A question can be about how a thing feels or looks, and the world answers from what the design states, such as a timing held to the numbers of a feel standard ([Jump Feel](../gamedev/jump-feel.md)).
- A default walk has no persona and no context. A persona enters only at what is interesting enough to chase, through the flavors ([Game Flavors](../gamedev/game-flavors.md)).

## The Memory

- Code holds the memory: the facts, the questions on the player's mind, and what just happened.
- The questions on the mind are capped, four unless a walk says otherwise, about the span of working memory ([Cognitive Load](../psychology/cognitive-load.md)), and past the cap the question the player touched least recently is forgotten.
- A question is touched when the player asks it, chases it, names it as mattering most or meets it new, so a goal that keeps mattering stays, and one left alone slips.
- Within a step, what matters most counts as touched last, then what the player chases, so a fresh aside is forgotten before the focus.
- Every model call is briefed fresh with that memory alone, so no step leans on a model's own recall.
- The questions and the options stand numbered, and a reply points at one by its number, since a small model repeats words unreliably.

## The Model

- Each step is small enough for a small model, so a walk costs little and runs fast.
- A model is a command that reads its prompt and prints its reply, so a project picks its own, such as a small quantized model run locally.
- The Thought Walk, a base script in the tools, runs the loop, and the Walk Tally reads its trace.

## Related

- [The Thought Walk](the-thought-walk.md)
- [Cognitive Load](../psychology/cognitive-load.md)
- [Prompt Small Models Differently](../ai/prompt-small-models-differently.md)
