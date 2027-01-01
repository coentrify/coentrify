# Every Player Can Play

A game can be followed without its sound, played on any controls the player has, and set to fit the player before the first moment that asks for it.

## Why

A player who cannot hear the lines, reach a key or read the letters stops in the first minutes, and says nothing.

## Heard And Seen

- Speech has subtitles that say who speaks, offered before the first line is spoken.
- A sound the player has to act on, such as a step behind them, also shows on screen, with where it comes from ([Every Sense Carries It](game-design-laws-ui.md#every-sense-carries-it)).
- Nothing flashes past the limit ([Visual Effects](visual-effects.md#flashes)).

## The Controls

- Every action stands in one table with its keys, its buttons and its name, and everything reads that table: the game, the menus, the hints on screen and the settings.
- The player can put each action on another key or button, and every hint then shows the new one.
- A controller reaches every menu and every button, with no mouse.
- A press belongs to one screen: what a menu takes never reaches the game behind it, and the press that closes a menu does nothing in play.
- A key held while the window loses its focus counts as let go.
- A controller that loses its connection pauses the game, and the game says so.
- The hints show the device last used, and change as the player picks up another.

## The Letters

- Text can be made larger, and still fits, which code checks ([Pixel-Perfect Design Check](../ui/pixel-perfect-design-check.md)).

## The Settings

- The settings can be reached before the game starts, and from every pause. The first start opens with those the first minute depends on ([The Title Screen](the-title-screen.md#the-first-start)).
- Each setting takes effect at once, and stands as it was set after a restart.

## The Check

- A test changes every setting away from its start value, restarts, and reads each one back in the running game, never in the settings file.
- A test walks every menu by controller alone.
- A test holds each hint on screen against the table of actions.

## Related

- [Accessible By Default](../ui/accessible-by-default.md)
- [Easy Pause](game-design-laws-experience.md#easy-pause)
- [Save Games](save-games.md)
