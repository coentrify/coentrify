# A Crowd Is Many People

Relevant for: a game with spectators or a crowd.

A crowd is drawn as one thing and moves as many. Each person in it gets up, cheers and sits down at a moment of their own, and all of them answer what happens in front of them.

## Why

A thousand copies that jump in one frame are one copy, seen a thousand times. A crowd that cheers on a timer tells the player that nobody is watching.

## Each Their Own

- Every person has a start of their own in the movement, a color of their own in their clothes and a height of their own, drawn from a seed, so the crowd is the same one after a restart.
- A few bodies in many colors are enough from afar. Two alike never sit side by side.
- Some get up late, some stay seated, and a few look the other way.
- Empty seats tell how much a match matters, such as a half-empty hall in the first round and a full one in the final.

## The Crowd Watches

- The crowd answers what happens in play, such as a goal, a fall or a close miss, and never a timer.
- The answer starts with whoever sits nearest, and spreads outward.
- How many get up and how loud it grows follow how much the moment meant. A crowd that always stands has nothing left for the win.
- Picture and sound come from the same event, so the roar swells as the people rise.
- Between two moments the crowd sits, talks and murmurs.
- In danger, people look at somebody they know. The shopkeeper drops the shutter, the neighbors follow a moment later, and the far end of the square last.
- A miss gets a gasp or a groan on the player's side. Sudden silence sounds like a verdict, and is kept for a story that wants one.

## The Cost

- The whole crowd is one mesh, drawn many times in one call (GPU instancing). The movements are baked into a texture that the graphics card plays (vertex animation texture), and each person's own start is a number on their copy.
- One measurement of 6,072 spectators on a fast card gave 28 frames a second as separate characters and 57 as baked copies, with 21,369 draw calls against 276. What the slowest target device carries is measured in the game ([Frame Budget](frame-budget.md)).
- The rows next to the play are real characters, and the far ones get fewer triangles ([Levels Of Detail](levels-of-detail.md)).
- A crowd behind the play stays darker and calmer than the play ([What Matters Reads Against Its Background](what-matters-reads-against-its-background.md#calm-around-it)).

Rests on: [Habituation](../psychology/habituation.md).

## The Check

- A test plays a goal, a miss and a quiet minute, and reads which answer the crowd gave to each.
- A still at the loudest moment is searched for two alike side by side.
- A clip of the first second of a cheer shows people rising one after another.

## Sources

- [6,000 Agents On One Game Thread](https://80.lv/articles/6-000-agents-on-one-game-thread-novel-high-performance-framework-for-gpu-driven-crowd-systems/), 80 Level, 2026, on a random start and color per spectator, a wave through the seats, and the measurement above, on an RTX 3070 at 1080p.
- [Visual Tricks That Make AI Games Look Real](https://x.com/ericdjav/status/2138976034402062694), on a crowd that reacts to the player and never to a timer.
- [Game Psychology For AI NPCs](https://x.com/jamie_sleight/status/2138789126178509255), on the shutter.

## Related

- [Game Design Laws: World](game-design-laws-world.md#the-world-reacts)
- [Fast By Design: Drawing And Loading](fast-by-design-drawing-and-loading.md)
- [Game Design Laws: Own Style](game-design-laws-own-style.md#dequantization)
