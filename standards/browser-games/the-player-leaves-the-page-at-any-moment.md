# The Player Leaves The Page At Any Moment

A player switches tab, clicks another window or closes the page mid-play, and comes back to nothing lost, stuck or jumped.

## Why

A page is left in three ways, and each stops something different. A game that listens for one of them breaks on the other two.

## The Focus Is Gone

- A click on the address bar or a second screen takes the focus, while the page stays visible and goes on drawing. Only `blur` tells of it.
- A key held at that moment never sends its `keyup` to the game. On `blur`, on hiding and at the end of a mouse lock, every held key and button is let go.
- What goes on while the player is away follows [AFK Safe](../gamedev/game-design-laws-experience.md#afk-safe).

## The Tab Is Hidden

- The draw loop stops in a hidden tab, and sound plays on. The game suspends its audio context on hiding, and resumes the context on return.
- A timer in a hidden tab without sound slows to once a second, and in Chrome to once a minute after five minutes. What a game grants for time away is worked out from the clock on return, never counted in ticks.
- The first frame after a return starts from a fresh clock. Otherwise the whole absence arrives as one step, and bodies fall through floors.

## The Page Is Closed

- The `visibilitychange` to hidden is the last event a page surely gets, above all on a phone. The save is written there.
- `unload` and `beforeunload` hold no save, since many closings never send them.
- A browser short of memory can throw a hidden tab out with no event at all, and the next visit loads the page from nothing. The save written on hiding is what the game comes back to.

## Keys The Browser Keeps

- In a Chromium window, Ctrl or Cmd with W, T or N goes to the browser, and the page cannot stop it. A game with W for forward puts no held action on Ctrl, since the two together close the tab.
- In Chromium's fullscreen those keys reach the game, which then has to stop them itself.
- Tab, Space, the arrow keys and the right mouse button move the focus, scroll or open a menu. The game takes them over during play alone, so its menus still work by keyboard.
- Keys are bound by their place, `code`, and shown by the letter on the player's own keyboard.

## The Check

- A test holds a key, sends `blur` and expects the character to stand still.
- A test sends the page into hiding, reloads and expects the save of that moment.
- A person tries each of the three once in a real browser, since an automated page never loses its focus ([What An Automated Browser Hides](what-an-automated-browser-hides.md#the-tab)).

## Related

- [Browser Saves](browser-saves.md)
- [Smooth At Any Frame Rate](../gamedev/game-design-laws-quality.md#smooth-at-any-frame-rate)
- [One Press Opens Sound, Mouse And Fullscreen](one-press-opens-sound-mouse-and-fullscreen.md)
