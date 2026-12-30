# A Choice In Play Has No Best Answer

What the player picks between in play, such as a weapon, a route, an upgrade or a way to spend, is each the better one somewhere. An option that is always picked is no choice.

Relevant for: a game whose player picks between weapons, routes, upgrades or recipes.

## Why

A player finds the best answer in an evening and does little else from then on. The other weapons, routes and recipes were made for nobody.

## The Choice

- An option that everybody always picks gets a reason to leave it, or the player simply has it.
- Each option is the best one in a situation the game really has, and those situations come round.
- An option costs something the others do not, such as time, room, safety or a thing given up.
- What an option costs and brings is seen before it is picked, as far as the character could know ([Answer The Player's Next Question](game-design-laws-guidance.md#answer-the-players-next-question)).
- What follows shows that the pick mattered.
- A choice the player cannot judge yet waits until they have played enough to judge it.

## What Is Kept And Never Used

- A scarce thing that might be needed later is kept to the last fight and never used, such as the one strong potion.
- The player sees where the next one comes from, or the thing fills up again at a place they know.
- A thing that fills up with time alone makes hiding and waiting the best play. Filling it up is earned by playing.

## What Feeds Itself

- A round of buying, making and selling that earns more than it costs makes money without end, and every price after it means nothing.
- A clever way through a fight or a level is the player's own, and stays. A round that empties the game's wants is closed.

## The Check

- The options stand as data, a row per option and a column per situation, such as the seconds a weapon takes for each kind of enemy.
- Code reads the table and fails on an option that is nowhere the best, and on one that is the best everywhere. The message names the option that beats it.
- Code buys the parts of every recipe, makes the thing and sells it, through chains of recipes too, and fails on a round that ends with more than it began with.
- The check is trusted once it has caught a planted best option and a planted round of profit ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).
- Code proves the numbers. Whether two players pick differently, and can say why, is asked at a playtest ([A Playtest Asks One Question](a-playtest-asks-one-question.md)).

Rests on: [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md), [Loss Aversion](../psychology/loss-aversion.md).

## Sources

- Sid Meier, Interesting Decisions, GDC 2012, [as Game Developer reports it](https://gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions), on the option a player always takes.
- Josh Bycer, [Avoiding The Hoarder Trap In Game Design](https://gamedeveloper.com/design/avoiding-the-hoarder-trap-in-game-design), 2016, on things that are kept and never used.

## Related

- [Game Flavors: Choice](game-flavors-choice.md)
- [Game Design Patterns: Choices](game-design-patterns-choices.md)
- [Incremental Pacing: What Keeps The Player Going](incremental-pacing-what-keeps-the-player-going.md)
- [No Try Hard](game-design-laws-progress.md#no-try-hard)
