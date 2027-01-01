# Jump Feel

A jump feels responsive and fair through a set of small corrections around a plain gravity jump, in 2D and in 3D alike: its shape, its forgiveness and its read.

Relevant for: a game with a jump.

## Why

A plain gravity jump is stiff and unfair: a tap and a hold give the same arc, the fall floats, and a press a moment off is thrown away.

## The Shape Of The Jump

- Variable height: while jump is held, the character keeps rising at the full jump speed for up to 0.2 s, and gravity takes over once it is let go, so a tap hops and a hold jumps about four times as high.
- The held rise ends when the head hits something, so a jump never sticks to a ceiling.
- Fast fall: once the character moves down, gravity doubles, and the top fall speed with it, so the fall is quicker than the rise.
- Apex hang: while jump is held and the vertical speed stays under about 40% of the jump speed either way, gravity halves, so the top of the jump lasts long enough to line up a landing.

## The Forgiveness

- Coyote time and the jump buffer, about 0.1 s each, stand in [Coyote Time And Input Buffer](game-design-patterns.md#coyote-time-and-input-buffer).
- The jump buffer is cleared when the character dies, respawns or a menu closes, so the press that closed a menu never jumps.
- Corner correction: a rise blocked at the edge of the head is shifted aside by up to half the body's width, in the direction of travel, or either way when going straight up. A character moving into the block bonks.
- Ledge correction: a move in the air blocked by a ledge's side lifts the body by up to half its width, so feet just under the top land on it. On the ground, every bump would turn into a stair, so the ground takes none.
- Wall jump reach: a wall jump works with a wall within about 40% of the body's width, and the kick locks steering toward the wall for about 0.16 s.
- In 3D the corrections work around the body's outline: a head nudged around an overhang's edge, and a body lifted onto a ledge it nearly reaches.

## The Read Of The Jump

- On takeoff the character stretches to about 0.6 wide by 1.4 tall, and on landing squashes by how hard it hit, from 1.4 by 0.6 up to 1.6 by 0.4, easing back within about a quarter of a second ([Juice](game-design-patterns.md#juice)).
- The character scales from its feet, so it stays on the ground, and only its look scales, never its collision shape. In 3D the volume is kept by scaling both other axes.
- A puff of dust rises at the feet on every jump, and on every landing at half the top fall speed or faster.

## How To Apply

- The numbers are Celeste's, from its published player code, apart from the fast fall's factor of 2, which is a common start. Celeste's scale is 8-pixel tiles and an 8 by 11 pixel body, so each number is read relative to the body and the jump speed, and tuned by playtest.
- Time is counted in physics ticks or seconds, never in rendered frames ([Smooth At Any Frame Rate](game-design-laws-quality.md#smooth-at-any-frame-rate)).
- The numbers hold through the whole game, since the hand learns them over days. An upgrade that changes the jump says so.
- Each correction is played twice in the test world, off and then on, with the same input, so its effect is seen.

Rests on: [The Sense Of Agency](../psychology/the-sense-of-agency.md), [Fitts's Law](../psychology/fitts-law.md), [Controllability](../psychology/controllability.md), [Motor Learning](../psychology/motor-learning.md).

## Related

- [A Feel Is Tuned While It Plays](a-feel-is-tuned-while-it-plays.md)
- [Game Design Patterns](game-design-patterns.md)
- [Game Design Laws: Quality](game-design-laws-quality.md)
