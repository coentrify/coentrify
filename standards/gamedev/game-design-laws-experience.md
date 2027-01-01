# Game Design Laws: Experience

Laws about what the player lives through from moment to moment. The index and the way a game uses the laws are in [Game Design Laws](game-design-laws.md).

## Always Something To Do

The player always has something to do. Short term, the pull to expand and explore. Mid term, the next objective and the one after it: the goals form a queue, so reaching one never leaves the player in the void that follows the last episode of a series. The queue brings no pressure, only something to want next. Long term, a dot on the horizon. When closing in on a dot, the outline of the next dot is already visible ([Each Loop Opens The Next](game-design-laws-progress.md#each-loop-opens-the-next)). The ultimate goal is not revealed too soon, but is visible from early mid-game. The law holds at every skill level: a skilled player who goes fast never runs out of things to do. Things in the world take time, a craft, a train on its way, the weather or the time of day, and meanwhile there is still something to do, so play never falls into a moment of what now. A technical wait, such as loading, is as short as it can be, and shows that it is working. Nothing new to pursue for a moment is not nothing to do: there is the state to check and the next choice to think about, such as the balance when there is nothing to buy yet. Leave space for thinking, just not too much when the player already knows what to do. The better the player plays, the less time there is to think.

Rests on: [Flow](../psychology/flow.md), [Resuming An Interrupted Task](../psychology/resuming-an-interrupted-task.md), [The Goal Gradient](../psychology/the-goal-gradient.md), [Response Time Limits](../psychology/response-time-limits.md).

## Natural Breaks

Play has natural breaks: quiet moments where stopping feels right, such as right after a high, a level or a loop just done, with the next one in view. The player can step away for a moment or stop for the day, and chooses the pace. The pull to play on comes from wanting, the feel of let me just do this and this before I go, never from pressure. A player so absorbed that everything else is forgotten, a primary need included, passes the bathroom test: the game is that much fun, and no hook holds the player there. After a break, such as walking the dog, the doorbell, a meal or the bathroom, the player wants to come back, jumps right in and is soon immersed again: the game stands as it was left, with the next goal in view and nothing between the player and play. A clock that drives the day may stop at its end and wait until the player ends the day: nothing progresses, and the player finishes what they were doing first, a breather from the clock. A natural break is no moment of what now: the next goal stays in view, and the world waits ([Always Something To Do](#always-something-to-do)).

Rests on: [Flow](../psychology/flow.md), [The Goal Gradient](../psychology/the-goal-gradient.md), [Resuming An Interrupted Task](../psychology/resuming-an-interrupted-task.md), [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md), [The Peak-End Rule](../psychology/the-peak-end-rule.md), [Hedonic Adaptation](../psychology/hedonic-adaptation.md), [Harmonious And Obsessive Passion](../psychology/harmonious-and-obsessive-passion.md).

## Exploration Is Rewarded

A player who looks around, opens something or goes somewhere unasked always finds something there: a thing to build, a clue, a secret. Curiosity pays, so the explorer keeps exploring.

Rests on: [Curiosity As An Information Gap](../psychology/curiosity-as-an-information-gap.md), [Variable Reward Schedules](../psychology/variable-reward-schedules.md).

## Full Control

The player feels in full control. Nothing is decided and nothing happens without the player taking action. A surprise of the world answers the player ([Fair Surprise](game-design-laws-world.md#fair-surprise)).

Work by hand, such as a minigame or a machine to operate, never holds the player:

- The hand goes wherever the player moves it. Where something to take lies outside the view, the view follows the hand.
- What the player points at is what they take, and it stays in the hand until they let go.
- The player can walk away at any point, and comes back to the work as it stood.
- The player moves again the moment the work is done.

Rests on: [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md), [The Sense Of Agency](../psychology/the-sense-of-agency.md).

## Player Agency

The player is free to do the wrong thing. Making a mistake, finding out and taking it back is part of the fun, and the right choice means nothing where the wrong one cannot be made. [Full Control](#full-control) says that nothing happens without the player, and Player Agency says that the player may get it wrong.

- What can be done is allowed, however unwise, and the player finds out what it brings ([Explain A Refusal, Never Warn](explain-a-refusal-never-warn.md)).
- What cannot be done can still be tried, and is refused with its reason.
- The one limit is a softlock. The design then gives the player a way back, and never takes the choice away ([No Softlock](game-design-laws-progress.md#no-softlock)).
- What a mistake costs is the game's own choice ([Game Flavors: Mistakes](game-flavors-mistakes.md)).
- No rule is made to spare the player a failure that may simply stand ([A Rule Holds For All Of Its Kind](../behavior/a-rule-holds-for-all-of-its-kind.md)).

Rests on: [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md), [Controllability](../psychology/controllability.md), [The Sense Of Agency](../psychology/the-sense-of-agency.md), [Failure That Leads On](../psychology/failure-that-leads-on.md).

## Your Own Hands

In a first-person view, the player sees their own hands holding what they hold. The hand grips the item and the arm leads off the edge of the screen, so nothing floats low at the side of the view. The hand reaches its grip by inverse kinematics, so the arm never snaps or flips ([Rigging For Animation: Inverse Kinematics](rigging-for-animation-inverse-kinematics.md)), and each use is animated in passes, tried in the game ([Animating In Passes](animating-in-passes.md)). An empty hand shows nothing, or rests out of view. The hands act out each use, such as a pour, a throw or a hand-over, so every action reads as the player's own. A first-person capture of a held item shows a hand on it, and the capture's review looks for it ([Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).

Rests on: [Presence](../psychology/presence.md), [Avatar Identification](../psychology/avatar-identification.md).

## Respect

The player feels respected. No dumb tutorials. Feeling the need for a tutorial is a sign that something is not obvious. A tutorial or a prologue, where a game has one, is a soft onboarding that never holds the hand too much, and may let the player skip ahead.

Rests on: [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md), [Rewards And Feedback](../psychology/rewards-and-feedback.md).

## Speedrun Ready

A returning player speedrunning the game has just as good an experience as a player starting for the first time.

Rests on: [Hedonic Adaptation](../psychology/hedonic-adaptation.md), [Cognitive Load](../psychology/cognitive-load.md), [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md).

## Once Per Save

A story cutscene plays once per save, the first time its moment comes: every later run of that save goes past it without stopping. A replayed run or a prestige never replays a story cutscene, and a new save plays it again. A progression minigame plays once per save too: a later run passes a won minigame at once, its outcome given.

Rests on: [Hedonic Adaptation](../psychology/hedonic-adaptation.md), [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md).

## AFK Safe

The player can always be away, planned, unplanned or urgent, without negative effects from the game state. The law goes two ways: nothing dies, nothing is lost and no events are missed while away, and nothing progresses beyond what the player set running. No blocking pop-ups that stop the game until OK is clicked.

- What the player set running keeps running until the player pauses it: a factory produces, perhaps until its materials run out, and currency grows.
- Nothing upgrades on its own, and no raid or heavy debuff lands while the player is away.

Rests on: [Loss Aversion](../psychology/loss-aversion.md).

## Easy Pause

Pausing is always easy.

Rests on: [Hedonic Adaptation](../psychology/hedonic-adaptation.md).

## Soft Sound

The mix is soft. A repeated sound varies a bit in pitch and length. A sound the player must notice, such as a warning, varies only a little, so it stays recognizable, and is spaced, so it keeps its bite. A layer belongs to its scene: it starts with the scene and stops when the scene leaves. A loud moment is placed on purpose, and the quiet around it makes it loud.

Rests on: [Habituation](../psychology/habituation.md).

## Fun First

Player experience is priority number one. The game is fun, and so is the main gameplay loop.

- A test of the design: a good game clips well. Plain footage of the game being played holds a viewer.
- Footage that does not hold up points at a change in the design, never at more steering.
- Nothing is designed for a clip: a good game produces those moments by itself.

Rests on: [Flow](../psychology/flow.md).

## Loop First

The core loop is fun in a greybox, before anything is built on it. Looks, content and story do not rescue a loop that is no fun bare. The law is also the gate of the Prototype phase ([Game Phases: Concept](game-phases-concept.md#prototype)).

Rests on: [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md).

## Related

- [Build In Passes](../behavior/build-in-passes.md)
- [Game Design Laws: Progress](game-design-laws-progress.md)
- [Game Design Laws: UI](game-design-laws-ui.md)
- [Game Design Laws: Story](game-design-laws-story.md)
- [Game Design Laws: Companions](game-design-laws-companions.md)
- [Game Design Laws: Guidance](game-design-laws-guidance.md)
- [Game Design Laws: World](game-design-laws-world.md)
- [Game Design Laws: Own Style](game-design-laws-own-style.md)
- [Game Design Laws: Quality](game-design-laws-quality.md)
- [Game Design Laws: Values](game-design-laws-values.md)
