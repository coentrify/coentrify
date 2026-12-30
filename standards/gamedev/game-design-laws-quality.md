# Game Design Laws: Quality

Laws about the bar everything in the game meets. The index and the way a game uses the laws are in [Game Design Laws](game-design-laws.md).

## Always Polished

The game that goes out is polished and fully done: once it is live, every version a player sees is. An unfinished game goes to controlled playtests only, and an early access sells polished parts and gates the rest ([Launch Strategy](launch-strategy.md)). Everything is of the same or similar quality.

- Whatever gets made is good at what it does, from the first version on. Player movement built in Pre-Alpha feels right, while the body that moves may still be a stand-in.
- The look and the finish wait for Alpha ([Game Phases: Development](game-phases-development.md)).
- The work follows the spirit of the task, never only its words ([Understand The Need](../behavior/understand-the-need.md)).

Rests on: [Processing Fluency](../psychology/processing-fluency.md).

## Every Mechanic Matters

Everything added, mechanics, content and systems alike, adds value to the experience, or it lowers the quality of the game by design. No mechanic, content or system is added for the sake of having one more. A mechanic gone irrelevant makes the player stop caring.

- A thing that fits no purpose is considered for cutting.
- A look at cutting a thing ends one of two ways: a purpose nobody had named is found, or the thing was distracting from the main game.
- An example: a player who can enter every house gets an endless loop of exploring without reward. The houses stay when the game is about feeling free and needing places to hide, or when a house has something to do.

Rests on: [Cognitive Load](../psychology/cognitive-load.md).

## Smooth At Any Frame Rate

The game plays the same at 30 frames a second and at 240, and holds its frame rate in its heaviest scene, so how it feels never depends on the machine.

- Movement, timers and cooldowns run per second, never per frame.
- An ease, a spring or a camera that follows is worked out from the time that passed, never as a fixed share per frame, so it draws the same curve on any machine. A spring stays calm after one long frame.
- The picture between two physics steps is worked out from both, so a body never jitters on a fast screen.
- Play and the interface each run on a clock of their own. Hitstop, slow motion and pause touch the clock of play alone.
- Physics runs on a fixed step, and a fast object is checked along its path, so it never passes through a wall between two frames.
- A frame keeps within its budget, 16.67 milliseconds at 60 frames a second, in the heaviest scene the game has, measured by its slowest frames, never by the average of an empty level.
- The time from a press to its picture is measured on a real screen, since aiming already suffers from about 40 milliseconds, and a faster game suffers more.
- A frame that misses its budget is found by its timing per system, and fixed where the time goes ([Frame Budget](frame-budget.md)).
- The game is built fast by design, so the budget holds without a profiler while gameplay is found ([Fast By Design](fast-by-design.md)).

Rests on: [Controllability](../psychology/controllability.md), [Response Time Limits](../psychology/response-time-limits.md), [Motor Learning](../psychology/motor-learning.md).

## Related

- [Game Design Laws: Experience](game-design-laws-experience.md)
- [Game Design Laws: Progress](game-design-laws-progress.md)
- [Game Design Laws: UI](game-design-laws-ui.md)
- [Game Design Laws: Story](game-design-laws-story.md)
- [Game Design Laws: Companions](game-design-laws-companions.md)
- [Game Design Laws: Guidance](game-design-laws-guidance.md)
- [Game Design Laws: World](game-design-laws-world.md)
- [Game Design Laws: Own Style](game-design-laws-own-style.md)
- [Game Phases: Development](game-phases-development.md)
- [Game Design Laws: Values](game-design-laws-values.md)
