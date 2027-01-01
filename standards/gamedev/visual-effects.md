# Visual Effects

How an effect, such as an explosion, a flame, a spell or a burst of coins, is timed, colored and built, so it reads at a glance and plays the same in every capture.

## Why

An effect that pops on and off reads as a glitch, and one drawn from loose random numbers can never be captured, compared or fixed twice the same.

## The Timing

- An effect plays in phases: an anticipation, a release, a spread, a hold and a decay.
- The start is fast and the end slow: the release lands within a frame or two, and the decay takes several times the spread.
- The release frame is drawn apart, such as a flash with a white core ([Hitstop And Impact Frame](game-design-patterns.md#hitstop-and-impact-frame)).
- A hit's effect lasts about 0.3 to 0.8 seconds and a large one 2 to 4 seconds, as numbers to start from before a playtest.
- An effect tied to an action, such as a swing or a cast, exports its wind-up, its hit times and its holds as data, and the game syncs the hold and the animation from that data, never from times set by eye ([Combat Feel: The Hit](combat-feel-the-hit.md)).

## The Color

- An effect's colors are one ramp from dark to bright, given as an option, so one effect is recolored for every element.
- White is kept for the hottest core alone.
- A ramp starts at about eight steps.

## A Shell

- A shield or a bubble is clear in the middle and bright at its rim, so what it holds stays in view, and it glows where it meets the ground.

## Flashes

- A flash says something heavy, such as an explosion or a last hit. A bright flash with nothing to say only annoys, and goes ([Focus Has A Reason](game-design-laws-values.md#focus-has-a-reason)).
- The picture never flashes more than three times in any second, counted over everything on screen together, since faster flashing can set off a seizure ([Accessible By Default](../ui/accessible-by-default.md)).
- What counts as a flash is a rise and a fall of a tenth of full brightness or more, over about 3 percent of the screen or more, so a muzzle flash close to the camera can count.
- Rapid fire, a strobe or a storm reads by a steady glow or by light that swells, never by a full flash per shot.
- A check counts the flashes in a capture of the busiest scene.

## The Build

- Every random number of an effect comes from its seed, so a capture with the same seed draws the same frames ([Captures And Reels](captures-and-reels.md)).
- A one-shot effect draws nothing at its end time, and a looping one wraps without a seam.
- A check plays each effect and refuses one that draws after its end or breaks at its loop's seam.
- The simulation steps at a fixed rate, whatever the frame rate, so an effect looks the same on every device ([Fast By Design](fast-by-design.md)).
- One power or size option scales an effect's particle count, its reach and its length together.
- An effect respects the setting that tones down shake and flashes ([Juice](game-design-patterns.md#juice)).

## In Pixel Art

- Color steps hard along the ramp, and softness lives only in additive light and in translucent smoke.
- Smoke is never a dithered checkerboard.
- An effect is built from rims and lines one pixel wide with light, never from flat fills.
- An effect reads at its native scale, with one focal point.

## Related

- [Combat Feel](combat-feel.md)
- [What Drifts In The Air](what-drifts-in-the-air.md)
- [One Wind Moves Everything](one-wind-moves-everything.md)
- [Game Design Patterns](game-design-patterns.md)
- [Captures And Reels](captures-and-reels.md)
- [Game Flavors: Art Style](game-flavors-art-style.md)
