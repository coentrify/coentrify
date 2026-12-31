# Game Design Laws: UI

Laws about what the player sees and touches. The index and the way a game uses the laws are in [Game Design Laws](game-design-laws.md).

## Communicate State

Always communicate state and interaction ([Communicate State](../ui/communicate-state.md)). What can be clicked reacts to hovering, what is disabled looks disabled yet stays readable, and what changed shows it. A cap is a gate: whatever is capped shows disabled with the cap explained in the tooltip, never hidden, and every cap needs a good reason, otherwise a better solution.

Rests on: [Flow](../psychology/flow.md).

## Every Sense Carries It

A game reaches the player through every sense at once: color and contrast, shape and icon, words, sound and feel. State and meaning travel on more than one of them, so every player understands from their own perspective. Nothing rests on color alone, and nothing on sound alone ([Every Player Can Play](every-player-can-play.md)). A set of marks is tried in gray before it is used ([Marks For States Differ In Shape](../ui/marks-for-states-differ-in-shape.md)).

Rests on: [Redundant Signals](../psychology/redundant-signals.md), [Color Vision Deficiency](../psychology/color-vision-deficiency.md).

## Alive World, Static Actions

The world feels alive: something always moves, slowly, never flashy. Movement tells the player the world is not paused: it breathes, and the player is in it, never looking at a still image. A movement that starts or stops draws the eye, so it is placed on purpose, or its pull is weighed first. Depending on the game, a setting for less motion, such as less head bob or a motion sickness mode, is worth considering. Actions feel static: each action is just there. No idle animations on buttons, no slow bubble-up animations on modals or pop-ups that hold a secondary action, because those make the player wait again. A view the hand moves, by a key, a drag or the wheel, moves in the frame the input arrives in, and only a move the world makes glides. A button acts as the mouse button goes down. The player stays in control.

Rests on: [Presence](../psychology/presence.md), [Motion Onset](../psychology/motion-onset.md), [Response Time Limits](../psychology/response-time-limits.md), [Motion Sickness](../psychology/motion-sickness.md).

## No Hard Edges

No sharp edge exists anywhere unless it is necessary. Every panel, button, row and box has rounded corners, if only slightly, and so does everything the scenes draw, a screen on a wall included. In the world the law holds in a softer form: nothing real is perfectly sharp, a building's corner is worn and a plank is sanded, so a model's edges carry a slight bevel, and a hard edge sticks out. A corner stays sharp only when the thing itself would read wrong rounded. In the world a sharp corner is a deliberate choice, and canon in the game: a blade, barbed wire, a spiked fence. An art style made of hard edges, such as Voxel, Low Poly or Pixel Art, keeps them ([Game Flavors: Art Style](game-flavors-art-style.md)).

Rests on: [Curved Over Sharp Contours](../psychology/curved-over-sharp-contours.md).

## Glow In Contrast

A glow always takes a color that contrasts the text it wraps. Light text glows in color, colored text glows dark.

Rests on: [Luminance Contrast](../psychology/luminance-contrast.md).

## Grouped At A Glance

What belongs together looks together, and what matters stands out ([Visual Grouping](../ui/visual-grouping.md)). A HUD, a menu and an inventory group by nearness, likeness and a shared panel, and what changes together moves together. A menu asks one thing at a time ([A Screen Asks One Thing](../ui/a-screen-asks-one-thing.md)). In the world, the player, a threat and what can be used stand as figure against the ground, each by a silhouette and a value of its own ([Depth Cues](depth-cues.md)).

Rests on: [Perceptual Grouping](../psychology/perceptual-grouping.md).

## No Layout Shifts

Controls never move. A button stays where it is while the player acts, so two quick upgrades land where they were aimed. A form keeps every row it can have: a row that does not apply shows grayed out, never left out.

Rests on: [Spatial Memory](../psychology/spatial-memory.md).

## Same Trigger Both Ways

What opens an interaction closes it. A menu that opens on Escape closes on Escape. A key that opens an inventory never does something else when it is pressed again while the inventory is open. The law is easy on expectations.

Rests on: [Processing Fluency](../psychology/processing-fluency.md).

## Say What Is Wrong

A warning says what is wrong. A warning sign alone leaves the player fishing for what is going on, so every warning carries its reason, and a supported choice is never warned about ([Explain A Refusal, Never Warn](explain-a-refusal-never-warn.md)).

Rests on: [Controllability](../psychology/controllability.md).

## Labels Name, Never Order

A label at a thing in the world names the action and the thing it works on, such as Climb The Ladder. A label never orders a step or an input: no "Add water first", no "Click a jar". A device shows its state, and the next step is the player's to find. A goal's title speaks in the game's own voice, never as a reference such as "The round". An ability's or an item's text says what it does, with its number, and flavor stands apart from it ([Everything On A Screen Earns Its Place](../ui/everything-on-a-screen-earns-its-place.md#what-a-thing-does)).

A check over the game's texts refuses a label of one word after its key, a line that opens with an input verb such as Click or Press or ends in "first", and a goal's title that opens with "The". An exception carries a comment with its reason.

Rests on: [Processing Fluency](../psychology/processing-fluency.md).

## Mouse First

Relevant for: PC.

The game plays best on a mouse and its wheel, the way most gamers play. A trackpad is taken into account for accessibility, never at the mouse's cost.

- Every notch of a wheel moves a list by one step, at once, however fast the wheel turns
- A trackpad's small movements add up to a step, so a list stays usable on one
- A close icon carries a lot of padding: a bigger button is easier to click
- A click in play acts on the press, never waiting for the release, so it feels snappier. A click that cannot be undone, such as deleting a save, acts on the release, so sliding off cancels it, or on a short hold, still quick for a player who is sure

Rests on: [Fitts's Law](../psychology/fitts-law.md), [Response Time Limits](../psychology/response-time-limits.md).

## Related

- [Game Design Laws: Experience](game-design-laws-experience.md)
- [Game Design Laws: Progress](game-design-laws-progress.md)
- [Game Design Laws: Story](game-design-laws-story.md)
- [Game Design Laws: Companions](game-design-laws-companions.md)
- [Game Design Laws: Guidance](game-design-laws-guidance.md)
- [Game Design Laws: World](game-design-laws-world.md)
- [Game Design Laws: Own Style](game-design-laws-own-style.md)
- [Game Design Laws: Quality](game-design-laws-quality.md)
- [Game Design Laws: Values](game-design-laws-values.md)
