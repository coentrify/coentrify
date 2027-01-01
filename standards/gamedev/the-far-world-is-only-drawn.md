# The Far World Is Only Drawn

Relevant for: a 3D game whose player can see far.

What the player sees and never reaches is drawn, never built. The ground stops out of sight, behind haze, a hill, a coast or a cloud.

## Why

Every world stops somewhere, and the eye goes straight to the spot: ground cut off against the sky, or a mountain that appears as the player comes near. Building on until nobody can see the end takes the time the near world needed.

## Three Rings

| Ring | What stands there | What it goes without |
| --- | --- | --- |
| Near | everything the player can reach, built whole | nothing |
| Far | large, simple shapes, such as hills, a skyline or a coast | collision, small detail, shadows of its own |
| Beyond | sky and haze | everything |

- The page of a place says where each ring starts, before the place is built.
- What stands in the far ring looks out of reach, such as across water or below a cliff, since a player walks toward whatever looks near ([Wayfinding](wayfinding.md#the-edge-of-the-world)).
- A shape in the far ring has a real place in the world, and grows a little as the player comes closer. One that stays the same size over minutes of walking gives the trick away.

## Where The Ground Stops

- The haze has the color of the sky right behind it ([Depth Cues](depth-cues.md#atmospheric-perspective)). Where the ground stops, the haze is full, so the cut and the sky are one color. At dusk and at night, both change together.
- A place known for clear air, such as a desert or a high mountain, hides its end behind a ridge or a coast.
- Pieces of the world come and go behind full haze or behind a hill, and never in sight ([A World Remembers: Loading And Unloading](a-world-remembers-loading-and-unloading.md)).
- Haze close enough to hide what the player has to see is a part of the game, decided as such, and never a way to save work.

## Above The Clouds

- A layer of clouds below a flying player hides the ground, and a few peaks that stand out of it are enough for a world.
- Inside a cloud the picture grows pale slowly and clears slowly, never as a flash ([Visual Effects](visual-effects.md#flashes)). What changes below changes there.

## The Check

- Captures from the highest point the player can reach, to every side, at noon and at night, show no cut and no seam.
- The same captures with the haze off show where the ground stops, so the haze is known to hide it.
- A clip at the player's highest speed toward the far ring shows nothing that pops in.

## Sources

- [Visual Tricks That Make AI Games Look Real](https://x.com/ericdjav/status/2138976034402062694), on haze in the color of the sky, big dark shapes behind it, a layer of clouds with a few peaks, and deciding what is built, faked and skipped.

## Related

- [Wayfinding](wayfinding.md)
- [Depth Cues](depth-cues.md)
- [Levels Of Detail](levels-of-detail.md)
- [Generated Worlds](generated-worlds.md)
- [Game Design Laws: World](game-design-laws-world.md#no-artificial-gates)
