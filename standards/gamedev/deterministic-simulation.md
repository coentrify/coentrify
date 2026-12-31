# Deterministic Simulation

How a game's simulation, its physics and its rules, plays the same from the same seeded scenario on every run, so a capture, a test and a replay show what the player saw.

## Why

A simulation that drifts between two runs makes a bug that cannot be repeated, a capture that cannot be compared and a test that fails once in a while.

## How To Apply

- The simulation steps at a fixed rate, whatever the frame rate ([Game Design Laws: Quality](game-design-laws-quality.md)).
- Every random number comes from the scenario's seed ([Devbox](devbox.md)).
- Every change is applied in a fixed order, such as bodies added and removed in a sorted order, never in the order a callback or an unordered collection gives.
- No rule reads the wall clock, the frame time or the order of a collection without an order.
- Physics runs in real units, meters, kilograms and seconds, with moving bodies about 0.1 to 10 meters long, and play stays within a few kilometers of the origin, where floats hold their precision.
- The check runs a scenario twice, or steps it, rolls it back and steps it again, and fails on any difference in the state.

## Related

- [Systems Stand Apart From What Shows Them](../architecture/systems-stand-apart-from-what-shows-them.md)
- [Devbox](devbox.md)
- [Captures And Reels](captures-and-reels.md)
- [Generated Worlds](generated-worlds.md)
- [Collision Proxies](collision-proxies.md)
