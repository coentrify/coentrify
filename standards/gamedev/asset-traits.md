# Asset Traits

A trait is what the player can do with an asset, picked from this catalog the way a game picks its flavors. Each trait names the states it needs from an asset, and the law it serves.

## Why

A trait written once says what an asset must hold to deliver it, so an asset is never made without the state its use case needs.

## How To Apply

- A trait is a heading: the use case in a sentence, a `Needs:` line with the states it needs, and a `Serves:` line with its law.
- A model's traits and states stand on the blueprints up its chain, and a model's own in its Config, its states covering what its traits need ([Asset List Template](asset-list-template.md)).
- A `Used By:` line beside the traits names who else uses the asset, such as allies or enemies, and how: passing through it, opening it, hiding behind it or coming out of it. An asset one of them uses is part of that one's navigation, never only the player's.
- Every state a trait needs is checked in the test world against its edge cases: someone standing in it while it moves, a save and a reload in the middle of it, the player backing into it, jumping at it and striking or blowing it up ([Asset Layers](asset-layers.md#the-test-world)).
- A game's own traits stand in `docs/design/traits.md`, in the same shape. A trait that holds for other games is filed with coentrify ([File A Change With Coentrify](../behavior/file-a-change-with-coentrify.md)).

## Interactive

The player can use the asset, and it shows that before the player does.

Needs: hovered.

Serves: [Communicate State](game-design-laws-ui.md#communicate-state).

## Reacts To Touch

Touching the asset leaves a trace the player can see.

Needs: touched.

Serves: [The World Reacts](game-design-laws-world.md#the-world-reacts).

## Idle Motion

The asset moves a little on its own, slowly, so the world never looks paused.

Needs: idle.

Serves: [Alive World, Static Actions](game-design-laws-ui.md#alive-world-static-actions).

## Destructible

The player can break the asset, and the break stays.

Needs: damaged, broken.

Serves: [The World Reacts](game-design-laws-world.md#the-world-reacts).

## Enterable

The player can go inside.

Needs: open.

Serves: [Exploration Is Rewarded](game-design-laws-experience.md#exploration-is-rewarded).

## Lockable

The asset is shut until the player meets its condition, such as a key, a puzzle or a moment of the story, and it shows before the player tries whether it opens now, will open later, or never opens.

Needs: locked, unlocked.

Serves: [Communicate State](game-design-laws-ui.md#communicate-state).

## Carriable

The player can pick the asset up and carry it.

Needs: held.

Serves: [Friction In The World](game-design-laws-world.md#friction-in-the-world).

## Related

- [Asset Layers](asset-layers.md)
- [Asset List Template](asset-list-template.md)
- [Game Flavors](game-flavors.md)
