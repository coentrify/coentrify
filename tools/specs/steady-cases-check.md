# Steady Cases Check

A spec for the hygiene check that refuses the race sources code can find in a case without false alarms, so a case that runs once stays steady ([Building A Ticket](../../standards/tickets-workflow/building-a-ticket.md#definition-of-done)). Each project's suites read differently, so a project builds the check from this spec in its own stack.

## What It Refuses

- A fixed wait in a story or a case, such as a sleep or a timeout given in milliseconds, in place of a wait on the state it checks.
- A random number a case leaves free, in place of a seeded or a fixed one.
- A browser case's read of the test runner's own clock, in place of the page's clock or the fake one.
- A Godot check script that times a play by `Time.get_ticks_msec()` or `Time.get_ticks_usec()`, in place of physics steps ([Godot Suites On A Fixed Step](../../standards/godot/godot-suites-on-a-fixed-step.md)).
- A Godot check script that waits on a sound's `finished` or loops on its `playing`, in place of the sound's starts or its own position, since sound keeps the clock's time.

## What It Leaves To Reasoning

- A timed read of an animation or a transition, a wait for frames and state shared between cases stay with the builder's reading, since code cannot find them without false alarms.

## The Failure

- The failure names the file, the line and the race source.
- The failure names Building A Ticket and the fix: the case waits on the state it checks, seeds its random numbers and reads the page's clock or the fake one, or in Godot counts physics steps and a sound's starts.

## The Check

- A case with a fixed wait refuses, naming the line.
- A case with an unseeded random number refuses, naming the line.
- A browser case that reads the runner's clock refuses, naming the line.
- A Godot check script that times a play by `Time.get_ticks_msec()` refuses, naming the line.
- A Godot check script that waits on a sound's `finished` refuses, naming the line, and one that counts its starts passes.
- The same case waiting on the state it checks, with a seeded number and the page's clock, passes.
