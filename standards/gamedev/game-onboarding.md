# Game Onboarding

`coentrify game` starts a game. The command asks for the mode first, sets the project up, and runs the phases the way the mode says.

## Why

The mode decides who leads and who decides from the first question on, so it opens the most different paths, and comes before anything else.

## The Mode

The agent asks for the mode first, with a line per mode, and recommends `guided` ([Creative Agency](../autonomy/creative-agency.md#the-setting)).

- `manual` - the director leads and decides, and the agent processes.
- `assisted` - the director leads and decides, and the agent advises at each choice.
- `guided` - the agent asks, and the director decides.
- `streamer` - the director talks in loose words as the game is made, and the agent decides and builds with no question in between.
- `autonomous` - the agent decides, and the director vetoes afterward.

## The First Question

- `autonomous` - "Give me your prompt": what the game starts from, in any shape, such as a theme, a pitch, a list of elements or a book to adapt.
- `streamer` - "Just start talking": the stream itself is the input, read message by message ([Creative Agency: Streaming](../autonomy/creative-agency-streaming.md)).
- `guided` - a start prompt if the director has one, then the questions layer by layer, open ones and flavor picks, with how niche the game should be among the first ([Audience Profile Template](audience-profile-template.md)).
- `assisted` and `manual` - "What do you want?" The director leads from there.
- An input given with the command is kept for after the mode.
- Once the scope is known, the agent says in a line what the run holds: the phases ahead, the director's playtests, and where this session stops.

## The Set Up

- A folder that is not set up yet is set up the way `coentrify make no mistakes` does, with the game's defaults: the Gamedev, Psychology and Autonomy modules beside the core ones, the tickets workflow and the VitePress wiki.
- `agency` in `coentrify.json` takes the mode.
- The engine and the stack are chosen from the game's needs: its scope, kind of play and world, its platforms, and who builds what and where, such as a director building levels in an editor.
- Neither the agent's environment nor a module coentrify ships decides the engine. A limit of the environment is named as a cost, and the work moves to a machine that fits. An engine coentrify lacks gets a module of the project's own.
- The engine is a costly choice ([Reason Or Ask](../behavior/understand-the-need.md#reason-or-ask)). Below `streamer`, the agent recommends one with its reasons, and the director picks before any stack module is adopted. At `streamer` and `autonomous`, the agent picks, unless the director's words name one, and names any pull its environment had.

## The Run

The run goes phase by phase, as long as its scope, with its gates called on their check questions ([Game Onboarding: The Run](game-onboarding-the-run.md)).

## Related

- [Game Onboarding: The Run](game-onboarding-the-run.md)
- [Creative Agency](../autonomy/creative-agency.md)
- [Game Phases](game-phases.md)
- [Game Flavors](game-flavors.md)
- [Gate Check Questions](gate-check-questions.md)
