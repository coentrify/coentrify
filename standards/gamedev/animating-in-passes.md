# Animating In Passes

An animation is built in passes, each a layer that adds detail only to what the pass before proved in the game: the spec, the blocking, the spline pass and the polish. Each pass ends on a gate of measured checks and a clip from the game, so an agent can make an animation and judge it.

## Why

Timing or a pose that is unclear in its plain state stays unclear under any detail, and a single still shows no timing, so each pass is judged in motion, in the game.

## The Spec

- The spec is written before any key: the character's weight and personality, the action's beats with a frame count each, such as the anticipation, the action and the follow-through, every contact, such as a hand on a handle, and the blends in and out.
- A reference sets the beats: a video, a library clip of the action retargeted to the rig, or the action roughed out with plain boxes.

## The Blocking

- The blocking holds the fewest key poses that tell the action, stepped, one on each beat of the spec.
- The gate takes a still of each key pose, and each pose's silhouette reads on its own ([Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)).
- The gate plays the blocking in the game with its blends, in a clip ([Captures And Reels](captures-and-reels.md)), and checks that each beat lands on its frame and each contact reaches its goal.
- A blocking that fails its gate is reworked, never carried into the spline pass.

## The Spline Pass

- The spline pass adds the in-betweens, eases the spacing, exaggerates the squash and the stretch, and cleans up the arcs.
- A style that copies drawn animation skips the in-betweens and keeps its steps to the end (stepped keys), with each pose set by hand. The camera, the character's way through the world and the answer to a press stay smooth.
- The gate samples the animation in the engine each frame: no joint turns more than a set angle between two frames, a planted foot or a gripping hand holds its contact, and the blends in and out hold ([Rigging For Animation: Runtime Checks](rigging-for-animation-runtime-checks.md)).
- The gate ends on a clip from the game.

## The Polish

- The polish adds the fine detail: the face, and the parts that follow the body, such as cloth, hair or a held item, on the engine's springs where it has them.
- The gate ends on a clip from the game.

## Who Judges

- A clip is judged against how a person would do it, at full speed and slowed down ([Motion Is Judged In Motion](motion-is-judged-in-motion.md)).
- A gate's checks run as tests, and a pass with a failing check goes back.
- Whether the timing reads and the pose has appeal is taste: the agent judges it from the clip for a kind at `system` or lighter, under veto, and asks the director at `thing` and `detail` ([Design Control](../behavior/design-control.md)).

## Sources

- [Guilty Gear Xrd At GDC 2015](https://game.watch.impress.co.jp/docs/news/20150307_691725.html), Game Watch, in Japanese, on a 3D game animated with key poses alone, after drawn animation.

## Related

- [Build In Passes](../behavior/build-in-passes.md)
- [Rigging For Animation](rigging-for-animation.md)
- [Asset Layers](asset-layers.md)
- [Your Own Hands](game-design-laws-experience.md#your-own-hands)
- [Captures And Reels](captures-and-reels.md)
