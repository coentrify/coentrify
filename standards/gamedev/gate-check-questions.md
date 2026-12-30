# Gate Check Questions

Every phase gate of a game has a few check questions, each tied to a law or a standard, that an agent answers with its reasoning. The questions prepare the director's call, and at the `direction` level they make it, under veto.

## Why

A gate that waits on taste stalls an agent, and a question tied to a law turns taste into reasoning that can be checked.

## How To Apply

- The questions stand on the phase page under `## Check Questions`, each with its answer and the reasoning behind it, written before the gate is called.
- The `Gate:` line stays the gate, and its questions prepare it ([Project Lifecycle](../behavior/project-lifecycle.md)).
- The director calls the gate. At the `direction` level, the gate passes when its questions do, and the reasoning stands for the director's veto ([Design Control](../behavior/design-control.md)).
- An answer only play can give, such as whether the game is fun or whether strangers find their way, reads unverified until someone has played, and the call names it so ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).
- A game adds questions for its own laws, and leaves one out with a reason, the way its laws doc does ([Game Design Laws](game-design-laws.md)). A question left out stays on the page, with the reason as its answer.
- The hygiene check that fails a phase page without its `Gate:` line also fails a passed phase, one whose page carries `Passed:`, whose questions have no answer ([Work Tracking: Phases](../tickets-workflow/work-tracking-phases.md)).
- The hygiene check also fails the page of a phase not yet passed that lacks one of its gate's questions here, the ones under its phase's heading, matched without links or the question mark. A passed phase keeps the questions it was called on.
- The Prototype keeps its own questions ([Prototype Phase Template](prototype-phase-template.md)).

## Concept

### Idea

- Does the line promise something fun to do? ([Fun First](game-design-laws-experience.md#fun-first))
- Does the game fall without each of its pillars, and is what sets it apart named? ([Unique Where It Counts](game-design-laws-own-style.md#unique-where-it-counts))
- Does each pillar name what the player feels, the core feeling among them? ([Game Phases: Concept](game-phases-concept.md#idea))
- Was the engine picked from the game's needs, and at any level but `direction`, by the director? ([Game Onboarding](game-onboarding.md#the-set-up))

### Gathering

- Does the dump hold enough to outline a start, an end and the loop between? ([Start And End](game-design-laws-progress.md#start-and-end))

### Outline

- Does it name the core loop to prototype, with every main Kind Of Play pick in it? ([Loop First](game-design-laws-experience.md#loop-first), [Prototype Phase Template](prototype-phase-template.md))
- Is the smallest whole game named, from New Game to the credits, and is what one more of each kind costs counted? ([What One More Costs](what-one-more-costs.md))
- Does every mechanic in it add value? ([Every Mechanic Matters](game-design-laws-quality.md#every-mechanic-matters))

## Design

### Lore

- Does the story show more than it tells? ([Show, Don't Tell](game-design-laws-story.md#show-dont-tell))
- Is the message in the experience, never inserted? ([Embedded Relevance](game-design-laws-story.md#embedded-relevance))

### World Building

- Is the world built from a picked look and the lore's skeleton? ([A Product Is Seen Before It Is Taken Apart](../behavior/a-product-is-seen-before-it-is-taken-apart.md))
- Can the player find the way? ([Wayfinding](wayfinding.md))
- Do dense and sparse, danger and safety set each other off? ([Contrast](game-design-laws-world.md#contrast))
- Is every route part of a loop, each dead end there on purpose? ([No Dead Ends](game-design-laws-world.md#no-dead-ends))

### Gameplay

- Does the player want each thing before having it, and earn it? ([Desire Before Reward](game-design-laws-progress.md#desire-before-reward), [Earned Progress](game-design-laws-progress.md#earned-progress))
- Do the systems open possibilities? ([Emergent Gameplay](game-design-laws-progress.md#emergent-gameplay))
- Is every option the player picks between the best one somewhere? ([A Choice In Play Has No Best Answer](a-choice-in-play-has-no-best-answer.md))

### Demo

- Do its look, sound and play carry one message, and is what it taught written into the style? ([In Harmony](game-design-laws-own-style.md#in-harmony), [Asset Layers](asset-layers.md))

### First Playable

- Is it fun, and does plain footage of it hold a viewer? ([Fun First](game-design-laws-experience.md#fun-first))
- Does each new thing land, one at a time? ([Adopt, Repeat, Confirm](game-design-laws-guidance.md#adopt-repeat-confirm-arc))

### Game Design

- Does the groove expand, with rewards that grow? ([Cadence](game-design-laws-progress.md#cadence))
- How do the ratio, the composition and the synergy of the standards, the flavors, the game's own choices and its rules broken on purpose hold up, once the game is weighed? ([Rules Broken On Purpose](game-design-laws-own-style.md#rules-broken-on-purpose), [Weighing A Game](weighing-a-game.md))

## Development

### Pre-Alpha

- Does the player always know what is coming? ([Know What Is Coming](game-design-laws-progress.md#know-what-is-coming))
- Can the player pause and step away without a loss? ([Easy Pause](game-design-laws-experience.md#easy-pause), [AFK Safe](game-design-laws-experience.md#afk-safe))

### Alpha

- Is everything that goes out polished? ([Always Polished](game-design-laws-quality.md#always-polished))
- Do the senses carry one message? ([In Harmony](game-design-laws-own-style.md#in-harmony))

### Beta

- Was the result that would change the game written down before each playtest? ([A Playtest Asks One Question](a-playtest-asks-one-question.md))
- Do strangers find their way without being told? ([No Yellow Paint](game-design-laws-guidance.md#no-yellow-paint))
- Can every play style finish the game? ([No Try Hard](game-design-laws-progress.md#no-try-hard), [Doable 100%](game-design-laws-progress.md#doable-100))

## Live

### Release

- Does the launch follow the strategy the game chose? ([Launch Strategy](launch-strategy.md))
- Is the game weighed once more, and every finding decided? ([Weighing A Game](weighing-a-game.md))

### Aftercare

- Does the first feedback reach intake, through its playtest file? ([Game Work Workflow](game-work-workflow.md))

## Related

- [Game Phases](game-phases.md)
- [Prototype Phase Template](prototype-phase-template.md)
- [Design Control](../behavior/design-control.md)
- [Weighing A Game](weighing-a-game.md)
- [Project Lifecycle](../behavior/project-lifecycle.md)
