# What An Automated Browser Hides

A browser driven by a test grants presses and focus that a player's browser withholds, and often draws without a graphics card, so each check sets up the player's case on purpose.

## Why

The check passes, and the player gets a silent game, a loose mouse or a character that runs on by itself. Every line here was seen in Chromium 159 under Playwright 1.66, and is tried again when either moves on.

## The Press

- Code run through `page.evaluate` counts as a press by the player. Sound and the mouse lock asked from there are granted. A check presses with `page.click` or `page.mouse`, and evaluates nothing in the page before.
- What stood before the press is read from the page's own log.
- Playwright's default headless Chromium, the headless shell, grants a mouse lock asked once fullscreen has opened, though fullscreen used the press up. The full browser, picked with `channel: 'chromium'`, refuses the lock as the player's does.
- The flag `--autoplay-policy=user-gesture-required` sounds strict, and lets a page start sound with no press at all. A run with no autoplay flag behaves as the player's browser does.

## The Tab

- A page behind another tab stays visible and focused, and goes on drawing at full rate. Neither `blur` nor `visibilitychange` ever comes on its own.
- A check of leaving the page sends those events itself. A person tries the real thing once.

## The Picture

- On a machine without a graphics card, Chromium draws WebGL in software, with SwiftShader. Such a run proves what is drawn, and says nothing of how fast.
- Every capture and every time a run reports carries the name of the renderer, read through `WEBGL_debug_renderer_info`. A frame time from a software renderer is refused.
- `navigator.gpu` stands there even where no graphics adapter does, and a library may then draw with WebGL instead. The run's log names the way it really drew.

## The Check

- Each check of a press fails once with the press taken out, and each check of sound fails once with the `resume()` taken out ([Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)).

## Related

- [One Press Opens Sound, Mouse And Fullscreen](one-press-opens-sound-mouse-and-fullscreen.md)
- [The Player Leaves The Page At Any Moment](the-player-leaves-the-page-at-any-moment.md)
- [Frame Budget](../gamedev/frame-budget.md)
- [Silent Runs](../gamedev/silent-runs.md)
