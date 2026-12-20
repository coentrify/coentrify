# AI Craft Terms

The established terms of the crafts the ai standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Intent Routing](#intent-routing) - matching requests to actions
- [Prompting](#prompting) - writing instructions a model follows

## Intent Routing

- closed label set - a fixed list of actions a classifier must pick from
- exact match - a deterministic lookup of known phrasings, the fast path
- fallback - the path a request takes when the fast path misses
- false positive - a request wrongly matched to an action
- fuzzy matching - matching that tolerates typos and small variations
- grounding - answering from the system's real state, such as listing only wired-up capabilities
- intent classification - mapping a request to one of a fixed set of intents
- out-of-scope detection - an explicit "none" class for requests that match no action
- slot filling - extracting the parameters an intent needs from the request

## Prompting

- few-shot prompting - worked examples in the prompt that show the expected answer
- hallucination - a confident answer the model has no basis for
- instruction following - how reliably a model keeps to the rules it was given
- max tokens - the cap on a reply's length set in the request
- model tiering - routing work to the smallest model that does it well
- negative example - an example of what must not match or must be refused
- system prompt - the standing instructions given before the conversation
- temperature - the sampling setting that trades determinism for variety
- zero-shot prompting - an instruction with no worked example

## Related

- [Craft Terms](../docs/craft-terms.md)
