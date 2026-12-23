# Goal Legibility Check

Relevant for: a game with objectives the player follows.

A check run over the objectives' data and the built world holds that each step of an objective reads to a newcomer: its target seen, its prompt true, its walk short and its goal clear.

## Why

Checks know where everything is, so none of them asks what a newcomer can see. A first player can meet a starting item out of sight, a prompt that names a step that does not apply, or a goal object that reads as scenery, while every check passes.

## What It Holds

- From the spot where each step is given, the step's target is in view at the minimum share of the screen the game's design sets.
- A target out of view is marked by what the design places, such as a landmark, a light or a path, and a marker on screen only where the design decided one ([No Yellow Paint](game-design-laws-guidance.md#no-yellow-paint)).
- In every state of an interactable, its prompt names one action the state allows.
- The walk between two consecutive steps stays under the time budget the game's design sets ([Always Something To Do](game-design-laws-experience.md#always-something-to-do)).
- A goal object's reach stays clear of other bodies in every state of the world, such as each hour of a schedule or each phase of an event.
- Every threshold comes from the game's design page, never from the check, so a cozy game and a tense one each set their own.

## How It Runs

- The check reads the objectives' own data, so a new place or a new objective is covered with no work per item.
- The check uses line of sight and screen size read from each step's start, the interactables' states against their prompts, and path lengths over the navigation graph.
- A failure names the objective, the step, the measure and the design's threshold.
- The check runs in the game's checks on every landing that touches the world or the objectives.

## Beside The Thought Walk

- The thought walk asks what a newcomer understands, through a player who knows nothing ([The Thought Walk](../tests/the-thought-walk.md)).
- The check holds what code can measure, cheaply and on every landing, so the walk's attention goes to what only a player's reading finds.

## Related

- [A Goal Is One Simple Step](a-goal-is-one-simple-step.md)
- [Wayfinding](wayfinding.md)
- [Game Onboarding](game-onboarding.md)
- [Game Design Laws: Guidance](game-design-laws-guidance.md)
