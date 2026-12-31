# A Step Waits For What Replaces Its Base

A step fitted to a part that another step replaces waits for the replacement, so nothing is fitted twice.

## Why

A feature is cut into five steps, and the fifth replaces the base that three of the others are fitted to. Each step can be built today, so none seems to wait on anything. The three land on the old base and are made again a week later.

## How To Apply

- When work is cut into steps, one question is asked of each: is it fitted to a part that another step replaces?
- A yes names the replacing step under Depends On, with what it replaces, and the replacement is made first.
- The question is asked from the other side too: a ticket that replaces a part looks for every open ticket fitted to the old one, those of other stories included, and each of them waits.
- A wait on another story stands on the story's page ([Work Tracking: Blocked Stories](work-tracking-blocked-stories.md)).
- A step that is at work when the replacement is decided is rounded off at what holds on the new part as well.

## Where Nothing Waits

- A step whose fit to the new part is a small change, such as one value set anew, goes ahead and names that change in its ticket.
- A step the director wants before the replacement can stand goes ahead on the director's word. The director hears first what will be made twice.

## Example

A garden gets a bench, a lamp and a hedge, each set to the ground's height, and a fourth ticket makes the ground anew with a slope. The ground goes first, and the three name it. The sign on the gate touches no ground, and waits for nothing.

## The Check

- A cold reader, given the open tickets of an area, names each pair in which one replaces what the other is fitted to, and finds the wait written for each.

## Related

- [Small Tickets Run As A Relay](small-tickets-run-as-a-relay.md)
- [An Area Is Read Before Its First Builder](an-area-is-read-before-its-first-builder.md)
- [A Few Before Many](../behavior/a-few-before-many.md)
- [Backward-Trace Missing Prerequisites](../behavior/backward-trace-missing-prerequisites.md)
