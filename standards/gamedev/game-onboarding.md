# Game Onboarding

`coentrify game` starts a game. The command asks how much of the design the director wants to decide, sets the project up, and runs the phases that way.

## Why

What the director decides shapes every question after it, so it comes before anything else.

## The Two Questions First

- "How much do you want to decide?", with a line per level of [Design Control](../behavior/design-control.md#the-levels), and `system` recommended. An area the director already cares about, such as the story, gets a level of its own.
- "How do you want to talk?", with a line per setting of [How The Director Talks](../behavior/how-the-director-talks.md#the-settings), and `questions` recommended for a new game, since the start asks the most.

## The First Question

- On `questions` - a start prompt if the director has one, then the questions layer by layer, open ones and flavor picks, with how niche the game should be among the first ([Audience Profile Template](audience-profile-template.md)). Only what the director decides is asked.
- On `stream` - "Just start talking": the stream itself is the input, read message by message ([How The Director Talks: In A Stream](../behavior/how-the-director-talks-in-a-stream.md)).
- On `studio` - "Give me your prompt": what the game starts from, in any shape, such as a theme, a pitch, a list of elements or a book to adapt.
- An input given with the command is kept for after the two questions.
- Once the scope is known, the agent says in a line what the run holds: the phases ahead, the director's playtests, and where this session stops.

## The Set Up

- A folder that is not set up yet is set up the way `coentrify make no mistakes` does, with the game's defaults: the Gamedev and Psychology modules beside the core ones, the tickets workflow and the VitePress wiki.
- `designControl` and `talk` in `coentrify.json` take the two answers.
- The engine and the stack are chosen from the game's needs: its scope, kind of play and world, its platforms, and who builds what and where, such as a director building levels in an editor.
- Neither the agent's environment nor a module coentrify ships decides the engine. A limit of the environment is named as a cost, and the work moves to a machine that fits. An engine coentrify lacks gets a module of the project's own.
- The engine is a costly choice ([Reason Or Ask](../behavior/understand-the-need.md#reason-or-ask)). The agent recommends one with its reasons, and the director picks before any stack module is adopted. At the `direction` level the agent picks, unless the director's words name one, and names any pull its environment had.

## The Run

The run goes phase by phase, as long as its scope, with its gates called on their check questions ([Game Onboarding: The Run](game-onboarding-the-run.md)).

## Related

- [Game Onboarding: The Run](game-onboarding-the-run.md)
- [Design Control](../behavior/design-control.md)
- [Game Phases](game-phases.md)
- [Game Flavors](game-flavors.md)
- [Gate Check Questions](gate-check-questions.md)
