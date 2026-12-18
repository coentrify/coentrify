# The Thought Walk: The Memory

How the player of a thought walk remembers: a few questions and facts on the mind, the rest in long-term memory, all held in code. The player that uses the memory is in [The Thought Walk: The Player](the-thought-walk-player.md).

## Why

A player who holds only what a person holds forgets, overlooks and recalls as a newcomer does, so the walk finds what a newcomer misses.

## Parts

- On The Mind - the questions and the facts the player holds now
- Long-Term Memory - the facts that left the mind, and their recall
- The Brief - the memory, fresh at every model call

## On The Mind

- Code holds the memory: the questions and the facts on the player's mind, the facts in long-term memory, and what just happened.
- The questions on the mind are capped, four unless a walk says otherwise, about the span of working memory ([Cognitive Load](../psychology/cognitive-load.md)), and past the cap the question least fresh is forgotten.
- A question is touched when the player asks it, chases it, names it as mattering most or meets it new, so a goal that keeps mattering stays, and one left alone slips.
- Within a step, what matters most counts as touched last, then what the player chases, so a fresh aside is forgotten before the focus.
- A question's freshness is the step it was last touched, plus a little for each step it mattered most, so a goal outlasts a run of fresh asides and still slips once it is left alone long enough.
- The facts on the mind are capped too, eight unless a walk says otherwise.
- A fact is touched when the player learns it, learns it again in other words, or recalls it.
- A fact touched at the step stays on the mind through it, since what the player just learned or recalled is in focus.
- A fact's strength is the sum of its uses, each fading as a power of its age ([The Power Law Of Forgetting](../psychology/the-power-law-of-forgetting.md)).
- A use is a step that learns, recalls or rehearses the fact, and a fact learned at a step that answered a question or surprised the player counts as more uses.
- A fact that serves what matters most is rehearsed at every step it serves.
- A question that a fact on the mind already answers closes, so the player never chases what it knows.

## Long-Term Memory

- Past the cap, the weakest fact moves to long-term memory.
- Before each step, code recalls onto the mind the few long-term facts that share the most words with the questions on the mind or the last result, the way a cue brings a memory back.
- A recalled fact gains a use, and stays on the mind longer than it did before ([Retrieval Practice](../psychology/retrieval-practice.md)).
- A fact the player learns again in other words brings the one in long-term memory back, the way a known thing is recognized.
- A fact no cue reaches stays in long-term memory, so a player can hold the answer and still miss it.

## The Brief

- Every model call is briefed fresh with the memory alone, so no step leans on a model's own recall.
- The questions and the options stand numbered, and a reply points at one by its number, since a small model repeats words unreliably.
- The Thought Walk, a base script in the tools, keeps the memory, and its trace names each fact stored and recalled.

## Related

- [The Thought Walk: The Player](the-thought-walk-player.md)
- [Cognitive Load](../psychology/cognitive-load.md)
- [Retrieval Practice](../psychology/retrieval-practice.md)
- [Prompt Small Models Differently](../ai/prompt-small-models-differently.md)
