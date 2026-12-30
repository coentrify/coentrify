# One Press Opens Sound, Mouse And Fullscreen

A game asks for sound, the locked mouse and fullscreen inside the player's own press, in the order the browser grants them, and handles every refusal.

## Why

A browser refuses all three without a press, and says so only in a promise or a state nobody reads. The game plays on, silent or with a loose pointer.

## The Press

- A mouse press counts when the button goes down, and a touch when the finger lifts. The Escape key never counts.
- Sound needs a press at any time before.
- The mouse lock and fullscreen each need a press of the last moments, so nothing is awaited or loaded between the press and the ask.
- Where one press opens both, the mouse lock is asked first and fullscreen right after it. Fullscreen uses the press up, and a lock asked after it is refused.

## Sound

- The audio context is made or resumed in the press. A context made earlier stays suspended, and the press alone never starts it.
- The context's state is watched for the whole session, since a phone call or a closed laptop interrupts it. A context found stopped is resumed at the next press.
- A `play()` the browser refuses is counted and logged. An empty `catch` around it hides a silent game.

## The Mouse

- After the player leaves the lock with Escape, a new lock is refused for a moment, even from a press.
- The way back in is therefore a button in the pause menu, and a refusal keeps that menu open for the next press.
- `unadjustedMovement` turns the system's mouse acceleration off, and some systems refuse the whole lock over it. The game then asks again without the option.
- A game shown in another site's frame needs that frame to allow the lock and fullscreen, which only the site can grant.

## The Check

- A test presses the start button with a real pointer, then reads that the audio context runs, that the lock's element is the canvas and that the page is fullscreen.
- The same test fails once with the two asks swapped, in a browser that enforces the press ([What An Automated Browser Hides](what-an-automated-browser-hides.md#the-press)).

## Related

- [The Player Leaves The Page At Any Moment](the-player-leaves-the-page-at-any-moment.md)
- [Easy Pause](../gamedev/game-design-laws-experience.md#easy-pause)
- [Silent Runs](../gamedev/silent-runs.md)
