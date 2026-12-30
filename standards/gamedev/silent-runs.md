# Silent Runs

Every run the agent starts of a product with sound, a game above all, is silent, and stays off the director's screen and keyboard.

## Why

The director's focus stays unbroken.

## How To Apply

- The director works beside the agent, and sound from a preview an agent opened plays on until someone closes it in that agent's session.
- A preview already open on a game is stopped at once.
- The agent never starts a game session for the director to look at: the director runs the game, or checks the acceptance captures and videos.

## Off The Screen

- A run of the engine that draws nothing is headless. A run that needs a picture starts in the background with no window at all, through an embedded or offscreen display, and hands the front back at once. A window placed off the screen can be clamped onto one.
- Capture runs are few, and share the graphics card through a lock, as many at once as the card keeps steady, measured on the machine.
- A project builds a quiet runner for its engine from the Quiet Runner spec in the tools, and names it in its testing doc.
- A hook refuses a shell command that runs the engine outside the quiet runner, and its message names the runner. An agent knows an engine's own command line and reaches for it by habit, so the rule alone does not hold.

## In A Browser

- A walk through the game, a check or a capture goes through the muted Playwright configs.
- The browser pane plays the game's sound out loud, and is never opened on a game that has sound.
- Walk a player journey through a capture spec, its screenshots read step by step, with the capture spec's output folder pointed at the scratchpad.
- Every Chromium launch for a game takes `--mute-audio`, and another engine its own mute setting, such as Firefox's `media.volume_scale` at 0. A new Playwright config carries the mute setting from the start.

## Related

- [What An Automated Browser Hides](../browser-games/what-an-automated-browser-hides.md)
- [Own Ports, Own Processes](../behavior/own-ports-own-processes.md)
- [Use The E2E Pipeline For Browser Probing](../e2e/use-the-e2e-pipeline-for-browser-probing.md)
- [Walk The User's Journey](../ui/walk-the-users-journey.md)
