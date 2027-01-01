# Game Design Patterns: Skill

Patterns that let the player feel themselves getting better. What a pattern is and when a game uses one is in [Game Design Patterns](game-design-patterns.md).

## Why

A player gets better without noticing it, unless the game gives the better play an answer of its own.

## The Perfect Window

Any good try works, and a try at the exact moment works better.

- The plain try is enough to go on, and the perfect one is never asked for ([Bands, Not Bullseyes](game-design-laws-progress.md#bands-not-bullseyes)).
- The thing itself shows the moment: a pose, a sound, a shadow that closes.
- The window is a length of time, never a count of drawn frames. The window starts at about a tenth of a second, and is tuned by playtest.
- A perfect try looks and sounds different from a plain one, so the player knows without a word.
- The pattern fails when the sign is hidden, since a perfect try is then luck.

Rests on: [Motor Learning](../psychology/motor-learning.md), [Rewards And Feedback](../psychology/rewards-and-feedback.md).

## Combo

Actions that follow each other closely build a count, and a pause ends it.

- The count brings something that is felt, such as a tone that climbs with each action.
- The time left to go on is seen or heard.
- Different actions feed the count, and one action repeated feeds it less and less.
- What ends is the count. Nothing the player had before the count goes with it.
- A combo lives within a fight or a run. One that has to be held through a whole level leaves no moment to look around.
- The pattern fails when one repeated action keeps the count alive.

Rests on: [Flow](../psychology/flow.md).

## Race Your Own Best

The player's own best try is there beside them: a see-through rider, or a mark on the wall where they came last time.

- The mark stands in the world, at the place it was reached, so a near miss is seen where it happened ([Odds Are True](game-design-laws-values.md#odds-are-true)).
- The gap shows during play, and never only at the end.
- A lost fight shows how far it came: one bar with this try, the best one and the end.
- The player's own best comes first. A stranger's record comes after it, if at all, and the next one within reach before the best there is.
- The player can switch the mark off.
- The pattern fails when the only mark is one the player will never reach.

Rests on: [The Goal Gradient](../psychology/the-goal-gradient.md).

## The Quick Retry

After a failure the player is back in play at once, close to where it went wrong.

- One press starts the next try, with no menu and no loading between. The time from the failure to the first move is measured, and starts at under a second.
- The player has seen what went wrong before the picture is gone.
- What the failed try changed is put back whole. A test fails twice in a row, and compares the state with a fresh start.
- Stopping is as easy as trying again, and the way out stands beside it. A retry is quick so that nobody waits, and never so that nobody gets a moment to think about stopping ([Natural Breaks](game-design-laws-experience.md#natural-breaks)).
- The pattern fails when the walk back is longer than the try.

Rests on: [Failure That Leads On](../psychology/failure-that-leads-on.md), [Response Time Limits](../psychology/response-time-limits.md).

## Related

- [Game Design Patterns](game-design-patterns.md)
- [Game Design Patterns: Choices](game-design-patterns-choices.md)
- [Game Design Patterns: Stakes](game-design-patterns-stakes.md)
- [Game Design Patterns: Systems](game-design-patterns-systems.md)
- [Combat Feel](combat-feel.md)
- [Respawn](game-flavors-death.md#respawn)
