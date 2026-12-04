# Aim Feel

Aiming feels precise and fair through a few hidden assists around the reticle: friction, adhesion and magnetism, each tuned per weapon and kept subtle, so a good shot feels like the player's own.

Relevant for: a game where the player aims.

## Why

A controller points far less precisely than a mouse, and a shot that looked right but missed by a hair feels like a bug. A player who lands shots without noticing help feels skilled.

## The Assists

- Friction: while a target is near the reticle, the aim turns slower, so a fine adjustment lands. Two nested circles around the reticle set it: the slowing starts as the outer circle touches the target, and is full at the inner one.
- Friction traces the target's main body, such as its spine, so a hand crossing the reticle for a moment slows nothing.
- Adhesion: the reticle follows a moving target slightly, so a strafing enemy stays in reach.
- Magnetism: a shot that misses by a little still hits, its direction bent toward the target within a circle around the reticle.
- Magnetism bends the shot's direction, never the bullet's path and never the target's hitbox. A hitbox grown larger would catch on the edge of cover the target hides behind.
- A critical part, such as a head, inside the smallest circle draws the shot over the body, so a hand that waves past never steals a headshot.
- A part that reads as the target, such as a cape, registers the hit, though it holds no health.
- Snap to target, for aiming with a stick or a touch in a top-down view: the aim snaps to the enemy the stick tilts toward, within a tolerance, and stays until the stick turns away.

## Strength

- Each weapon has its own circles: a sniper rifle helps less than a submachine gun.
- The assist grows with distance up to the weapon's effective range, then falls off quickly past it, so a shot out of range stays hard.
- Friction and adhesion are for a controller alone, since on a mouse they fight the player's muscle memory. Magnetism may help a mouse too, against an enemy that animates much.
- Between players, magnetism matters less, since a player's model animates less than an enemy's.
- The assists stay subtle and unseen, so the player feels the skill as their own.

## How To Apply

- The circles are tuned per weapon by playtest, with a debug view that draws them and the spot each shot will land.
- In a competitive game, every player with the same input gets the same assist.
- The sources are Witchfire's write-up of its aim assist and Halo's, as Halopedia describes them.

## Related

- [Game Design Patterns](game-design-patterns.md)
- [Combat Feel](combat-feel.md)
- [Jump Feel](jump-feel.md)
