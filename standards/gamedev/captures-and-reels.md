# Captures And Reels

The day-to-day proof of a game change is a capture or a reel from the seeded scenarios, never a hand recording. One capture script per level labels its stills by the ticket's id and writes them into the wiki's image folder, embedded in the ticket's Done part. One clip command records a short clip of one scenario. One reel script per level records highlights as segments and joins them into one video with the game's own sound.

## Why

The director can reproduce every state a capture shows.

## Captures

- A capture belongs to one ticket and is taken while that ticket is in progress, to see that what was just made looks good. A capture goes in its ticket's Done part ([The Done Part](../tickets-workflow/the-done-part.md)). There is no capture batch of every level at the close.
- A still that proves one ticket's state takes a name of its own, and is never retaken under it, so an archived ticket's Done part keeps showing what landed. A later ticket that changes what a still shows takes a new capture under a new name.
- A page that shows a living tool or screen keeps its stills under one name each, retaken as the thing changes, only where that part changed. Git holds the step before.
- A report that hands a visible change made outside a ticket to the director carries its picture. A ticket's picture stands in its Done part.
- Wait for the intro to settle before a still. Capture only what changed, plus a sanity check.
- Every capture, clip, reel and film pins its graphics setting, so a recording never changes with the setting the machine last kept.
- Every capture is read before it goes on the page ([Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).

## Clips

- A ticket that changes how something moves records a clip with the clip command, built once, which steps the scene a frame at a time. A clip goes into an ignored clips folder the local wiki serves, and its ticket's Done part embeds it from there, which a hygiene check holds.
- Git carries no ignored video. A wiki build in a worktree copies the videos it lacks from the main tree, and a landing brings a worktree's new ones back ([Landing](../../tools/specs/landing.md)).
- A video retaken under its name, such as a model's capture that moves, is embedded in the Done part of the ticket that retakes it, since a landing replaces the main tree's take only when the landed pages embed it.

## Reels

- Reels are recorded on demand only, never at a version's close: with a playtest on every version the director sees the motion and sound first hand. A reel's flow plays only where it is recorded, since each thing in it has its own case ([Test Design: The Pyramid](../tests/test-design-the-pyramid.md)).
- A segment starts from a scenario, marks its cut when the scene is on screen, records the sound, and saves both. The joiner orders the segments by recording time, since a shortened folder name loses its number.
- A level's reel runs on into the next level's opening. The changelog keeps a copy of a reel, when one is made, under the version's name.
- An edge flow worked on in the iteration goes into the level's reel or a small video of its own, so the director sees the flow that changed.

## In A Browser

- Park the mouse in a corner and hide any app frame the game draws, such as a custom title bar, before a still.
- A capture that runs a list of stills resets every option a still can set before each still, held buttons and actions included, so no still inherits the pose of the one before.
- A segment records the sound by tapping the audio graph in the page.

## How To Apply

- Suites and capture runs are muted ([Silent Runs](silent-runs.md)).
- Only the reel records sound.
- A recording, a reel's segment or a clip, knows its length, and fails when its video is shorter, or when more than 1 in 100 of its steps stall: a step with no frame drawn.
- A recording made in real time draws a pulse while it records, a small corner block that changes on every frame drawn.
- The pulse is drawn during a capture alone, never in play.
- The stalls are read from the pulse in the saved picture, so a scene that draws slower than the video, or one with faint motion, stalls only where a frame is lost.
- The pulse is filled in on the video watched, once its stalls are read.
- A video of a scene that moves 20 times a second at 25 frames a second, its pulse moving every step, saves.
- A video whose pulse holds on every tenth step fails with its count of stalls, and saves nothing.
- A video whose pulse never moves fails, saying its stalls cannot be read.
- Behavior that comes at random, such as an idle quirk, is captured with a fixed seed and a control that starts it at once, so every run shows it the same. Live play keeps its own dice.
- A recording is measured from its saved picture, never from the engine's count of frames drawn: a movie writer saves a frame for every step, drawn or not.
- The videos stay untracked in git, the reels and the changelog's copies alike: they are heavy, and generated from the code, like a build. Ignore the video folders on day one.
- A video of a state that can no longer be made, such as a reel of a retired build, is a historical reference, worth having when looking back. A project may track a historical reference, or a store page's video, as an explicit choice, linked from a page such as the retired prototype's phase page. Git stays small, so each tracked video is chosen.
- A still or a video is tracked only while a page shows it ([Docs Folder Structure](../docs/docs-folder-structure.md#images)).

## Related

- [A Film Is Made In Passes](a-film-is-made-in-passes.md)
- [Reels And Video Proof](../reporting/reels-and-video-proof.md)
- [Work Tracking](../tickets-workflow/work-tracking.md)
- [Devbox](devbox.md)
