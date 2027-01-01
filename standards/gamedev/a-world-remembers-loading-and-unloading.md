# A World Remembers: Loading And Unloading

When a world is loaded in pieces at all, and how a piece comes and goes with nobody noticing. What such a world keeps is in [A World Remembers](a-world-remembers.md).

Relevant for: a world larger than what is loaded at once, or one that may become so.

## Why

Loading in pieces brings doors that forget, ground that is not there yet and a hitch at each border. A world that fits in memory has none of those.

## Whole Or In Pieces

- The words open world decide nothing. The whole world is loaded in the shipped build on the smallest device the game targets, and its memory is read.
- A world that fits stays loaded whole, with what is far away drawn at a lower level of detail ([Levels Of Detail](levels-of-detail.md)).
- A world that does not fit is loaded in pieces: open ground by its distance from the player, and an interior by a trigger ahead of its door.

## Swapping A Piece

- A piece is built aside, checked to be complete, and only then put in.
- A piece that fails to build leaves what stood there as it was, with a line in the log.
- The ground a player arrives on stands before the player does.
- Whoever follows or chases the player needs ground where the player sees none, so what can be stood on loads farther out than what is drawn.

## Far From The Start

- A position in single precision moves in steps, about 1 millimeter 8 kilometers from the origin and 8 millimeters at 100 kilometers, so hands and weapons shake far out.
- A world that large shifts back to the origin as the player travels (floating origin), or holds positions in double precision. The choice is made before the first place is built.
- A saved position is given from its own area, so a shift of the origin moves nothing.

## The Check

- A test makes a piece fail to build, and finds the old one standing with the player on its ground.
- A test puts the player at the farthest corner of the world, and compares a hand's place over a few seconds of standing still with the same at the origin.
- A run through the world on the smallest device keeps its memory under the budget, and its slowest frame at a border under the frame budget ([Frame Budget](frame-budget.md)).

## Sources

- [Procedural Worlds](https://github.com/TheMarco/godot-game-skills/blob/main/skills/godot-procedural-worlds/SKILL.md) in Godot Game Skills, for ground beyond the view and the swap.

## Related

- [A World Remembers](a-world-remembers.md)
- [Generated Worlds](generated-worlds.md#the-streaming)
- [Fast By Design: Drawing And Loading](fast-by-design-drawing-and-loading.md)
- [The Far World Is Only Drawn](the-far-world-is-only-drawn.md)
