# Response Time Limits

Under about a tenth of a second, a response feels like the direct result of the action. Under about a second, the train of thought holds. Past about ten seconds, attention drifts.

## Why

An action answered at once feels like the player's own, and a wait the player can see the end of breaks nothing.

## The Evidence

- Miller 1968, Response time in man-computer conversational transactions, AFIPS Fall Joint Computer Conference, 267-277, [doi:10.1145/1476589.1476628](https://doi.org/10.1145/1476589.1476628).
- Card, Moran and Newell 1983, The Psychology of Human-Computer Interaction, Lawrence Erlbaum. A perceptual cycle of about 100 milliseconds.
- Nielsen 1993, Usability Engineering, Academic Press, chapter 5. The three limits as design rules.
- Jota, Ng, Dietz and Wigdor 2013, How fast is fast enough?, CHI, 2291-2300, [doi:10.1145/2470654.2481317](https://doi.org/10.1145/2470654.2481317). For direct touch, delays far below a tenth of a second still mattered.
- Claypool and Claypool 2006, Latency and player actions in online games, Communications of the ACM 49(11), 40-45, [doi:10.1145/1167838.1167860](https://doi.org/10.1145/1167838.1167860).
- Long and Gutwin 2018, Characterizing and modeling the effects of local latency on game performance and experience, CHI PLAY, 285-297, [doi:10.1145/3242671.3242678](https://doi.org/10.1145/3242671.3242678). The faster the game, the more a delay costs. A later paper by the two reports harm to aiming from delays as short as 41 milliseconds ([doi:10.1145/3290605.3300438](https://doi.org/10.1145/3290605.3300438)).
- How solid: the limits are long-held design rules, from experience more than experiment.

## Limits

- A tenth of a second is not instant for fast action, where tens of milliseconds count.
- The limits grade a wait: feedback past a second, progress and a way out past ten. The limits never call every wait a failure.
- Acting on the press fires the length of a click earlier. For an ordinary menu, the web's accessibility rules ask for action on release, or an undo, so a slip can be taken back (WCAG 2.2, criterion 2.5.2).

## The Laws On It

- [Alive World, Static Actions](../gamedev/game-design-laws-ui.md#alive-world-static-actions) - actions are instant
- [Always Something To Do](../gamedev/game-design-laws-experience.md#always-something-to-do) - a technical wait is short, and shows that it is working
- [Mouse First](../gamedev/game-design-laws-ui.md#mouse-first) - a click in play acts on the press, and one that cannot be undone keeps a way out
- [Juice](../gamedev/game-design-patterns.md#juice) - the feedback lands at once, around an action that stays instant
- [Hitstop And Impact Frame](../gamedev/game-design-patterns.md#hitstop-and-impact-frame) - a hold of a few frames after a hit lands, short enough to stay instant, with input buffered through it
- [Smooth At Any Frame Rate](../gamedev/game-design-laws-quality.md#smooth-at-any-frame-rate) - every frame within its budget, and the time from a press to its picture measured
- [Combat Feel](../gamedev/combat-feel.md#cancels) - the next press is answered inside the attack that runs
- [Communicate State](../ui/communicate-state.md) - a wait shows that it works, and a long one how far it is
- [A Wait Has A Limit](../ui/a-wait-has-a-limit.md) - the limit of a wait follows what a person feels
- [An Interactive Part Is Judged Live](../ui/an-interactive-part-is-judged-live.md) - the time of an answer is felt, and no still shows it
- [The Quick Retry](../gamedev/game-design-patterns-skill.md#the-quick-retry) - a start within a second keeps the thought whole
- [Combat Feel: The Swing](../gamedev/combat-feel-the-swing.md#the-three-parts) - the wind-up begins on the press

## Related

- [Fitts's Law](fitts-law.md)
- [Flow](flow.md)
