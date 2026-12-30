# Driving Feel

A vehicle feels good to drive when its handling is shaped for feel over fidelity: steering that narrows with speed, a speed that is felt, assists that read the player's intent, and simple collisions.

Relevant for: a game with vehicles the player drives.

## Why

A faithful simulation is hard to drive and rarely fun. A car built to feel good, one mechanic at a time, does what the player meant.

## Handling

- The front wheels' largest steering angle narrows as speed rises, such as ten degrees at low speed and two at high speed, since a sharp angle at speed brakes the wheels and slips the tires.
- The acceleration's torque varies with speed the same way, tuned for feel.
- A drift or a tire slip is a mechanic of its own, tuned for how it feels, and a game that wants drifting easy lets a drift start from steering alone.
- The car is steadied as it lands from a jump or a ramp, so a landing never spins it out by surprise.

## The Sense Of Speed

- Speed is read from what passes close by: posts, trees, lamps and marks on the road, at an even spacing along its edge. An empty plain feels slow at any speed.
- The field of view widens a little as the car speeds up, which makes the same speed look faster. A wide view makes more people sick, so its width is a setting.
- Motion blur never carries the speed. In one racing game it changed nothing the players felt, and in another a strong blur looked slower.
- The camera's height is tried low and high, since the studies disagree on which looks faster.

## The Road

- The road's width sets the speed it is driven at: on a road twice as wide, people go about twice as fast. A stretch is as wide as the speed it is meant for.
- A narrow stretch slows a player down before a corner, with no sign needed.

## Assists

- An assist reads the player's intent from the input and drives the car well in its context, such as braking into a corner, the way a racing simulation's optional assists do.
- An assist that does part of the driving can be a setting, so a player can turn it off and drive by hand.
- An arcade game may add forces and change the car's properties during a maneuver, until the maneuver is simple to do.

## Collisions

- The car's body collides as one simple box, since precise collisions make a game feel complicated and random ([Collision Proxies](collision-proxies.md)).

## How To Apply

- The handling grows one mechanic at a time, each tuned by feel before the next: the steering, a drift or tire slip, the ramps and jumps, and the landing.
- The numbers are tuned by playtest, at the game's own scale and speeds.
- The sources are Game Developer's introduction to racing game approaches and Rocket League's single collision box.

Rests on: [The Sense Of Speed](../psychology/the-sense-of-speed.md), [The Steering Law](../psychology/the-steering-law.md), [The Sense Of Agency](../psychology/the-sense-of-agency.md), [Skill Assistance](../psychology/skill-assistance.md), [Controllability](../psychology/controllability.md), [Motion Sickness](../psychology/motion-sickness.md).

## Related

- [Acceleration And Friction](game-design-patterns.md#acceleration-and-friction)
- [Jump Feel](jump-feel.md)
- [Smooth At Any Frame Rate](game-design-laws-quality.md#smooth-at-any-frame-rate)
