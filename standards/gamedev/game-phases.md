# Game Phases

A game goes through four stages, and each stage holds phases. A phase ends at a phase gate. The page shape of a phase is in [Work Tracking: Phases](../tickets-workflow/work-tracking-phases.md), and the game layer around the phases in [Game Work Workflow](game-work-workflow.md).

## Why

The game grows in steady steps, and a mistake is caught while it is still cheap.

## Three Words

- A stage groups phases. A studio with several games reads each game's place in one word.
- A phase is what Work Tracking calls a phase: an epic names it, and every rule about the current phase holds for it.
- A phase ends at its phase gate ([Project Lifecycle](../behavior/project-lifecycle.md)): a gate finds the right path forward.
- The industry also calls a phase gate a milestone.
- A unit of the game's content is a level, never a stage.

## The Stages

| Stage | What It Is | Phases |
|---|---|---|
| [Concept](game-phases-concept.md) | divergent: everything can change and nothing is wrong | Idea, Gathering, Outline, Prototype |
| [Design](game-phases-design.md) | convergent: the game is decided, on paper and in a first playable | Lore, World Building, Shaping and Demo (optional), Gameplay, First Playable, Game Design |
| [Development](game-phases-development.md) | the designed game is built | Pre-Alpha, Alpha, Beta |
| [Live](game-phases-live.md) | the game is out | Release, Aftercare, Post-Release |

## How To Apply

- A game grows from a few to many: the prototype proves the loop, the demo or the style sample the look, the first playable one of everything, and Development makes the rest ([A Few Before Many](../behavior/a-few-before-many.md)).
- Concept is loose inside: its phases may overlap and loop back.
- Concept's phases and Shaping accept at landing, and every other phase by verdict ([Work Workflow: Acceptance](../tickets-workflow/work-workflow-acceptance.md)).
- For every rule about the current phase, Concept counts as one phase.
- From Design on, a game is in one phase at a time.
- Every phase holds for every game, even when it is short: Pong's world is a black void, and its story can be a single line. Shaping and the Demo are the exceptions, taken together where the look is the bigger unknown.
- The page of a phase carries the leading question of its phase gate in a `Gate:` line, and its check questions with their answers ([Gate Check Questions](gate-check-questions.md)).
- Post-Release, the last phase of Live, has no phase gate, since the game is an everlasting project. Post-Release's page reads `Gate: none - the game is an everlasting project`.

## The Greybox

A greybox is the tool of three phases.

- Prototype greyboxes the core loop.
- World Building greyboxes the world of a 3D game, since only moving through it shows whether its size is right.
- First Playable is a greybox with one of everything.
- Pre-Alpha replaces the greyboxes with parts that read as what they are.

## Outsiders

- Who sees a demo is the director's pick, in the [Launch Strategy](launch-strategy.md).
- The phase gates of Pre-Alpha and Alpha allow a playtest by outsiders. Beta stays the phase that is about outsiders.

## Related

- [Project Lifecycle](../behavior/project-lifecycle.md)
