# Driving Feel

A vehicle feels good to drive when its handling is shaped for feel over fidelity: steering that narrows with speed, assists that read the player's intent, and simple collisions.

Relevant for: a game with vehicles the player drives.

## Why

A faithful simulation is hard to drive and rarely fun. A car built to feel good, one mechanic at a time, does what the player meant.

## Handling

- The front wheels' largest steering angle narrows as speed rises, such as ten degrees at low speed and two at high speed, since a sharp angle at speed brakes the wheels and slips the tires.
- The acceleration's torque varies with speed the same way, tuned for feel.
- A drift or a tire slip is a mechanic of its own, tuned for how it feels, and a game that wants drifting easy lets a drift start from steering alone.
- The car is steadied as it lands from a jump or a ramp, so a landing never spins it out by surprise.

## Assists

- An assist reads the player's intent from the input and drives the car well in its context, such as braking into a corner, the way a racing simulation's optional assists do.
- An arcade game may add forces and change the car's properties during a maneuver, until the maneuver is simple to do.

## Collisions

- The car's body collides as one simple box, since precise collisions make a game feel complicated and random ([Collision Proxies](collision-proxies.md)).

## How To Apply

- The handling grows one mechanic at a time, each tuned by feel before the next: the steering, a drift or tire slip, the ramps and jumps, and the landing.
- The numbers are tuned by playtest, at the game's own scale and speeds.
- The sources are Game Developer's introduction to racing game approaches and Rocket League's single collision box.

## Related

- [Acceleration And Friction](game-design-patterns.md#acceleration-and-friction)
- [Jump Feel](jump-feel.md)
- [Smooth At Any Frame Rate](game-design-laws-quality.md#smooth-at-any-frame-rate)
