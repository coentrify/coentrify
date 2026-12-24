# Making And Using Are Separate Tickets

Making a thing, or adding to one, is one ticket. Using it is another. A fresh agent makes the thing before the ticket that uses it.

## Why

What an agent holds in its context sets the quality of its work. A character made in the middle of a quest takes whatever attention the quest leaves, and comes out generic. A button changed in the middle of a campaign page takes the shape that page needs, and no other page can use it.

## What Counts As A New Thing

- A thing is new when the project has none that fits, and it can be named, looked at or used by itself.
- In a game: a character, a prop, a vehicle, a sound set or a screen.
- In an app: a component, a service that calls an API, a data page or a dialog.
- A thing the project holds already is reused, and gets no ticket.
- A part that makes sense only inside one thing, such as the drawer of a desk, belongs to that thing's ticket. A part that could be shared is a thing, even at its first use ([A Base Is Made With The Same Care](../behavior/a-base-is-made-with-the-same-care.md#shared-by-nature)).

## Adding To A Thing

What a thing lacks is added to the thing in a ticket of its own, never on the side of the work that needs it ([Making And Using Are Separate Tickets: Adding To A Thing](making-and-using-are-separate-tickets-adding-to-a-thing.md)).

## Splitting The Ask

- The split is made in refinement: each ask is read, a layer at a time, for every new thing and addition it needs, and each one gets a ticket ([One Layer At A Time](making-and-using-are-separate-tickets-one-layer-at-a-time.md)).
- A scene with a bench, a TV and a plant, none of them made yet, is four tickets: the bench, the TV, the plant, and the scene that places them.
- A page that shows orders from an API is split the same way: the service that fetches them, each new component, then the page that joins them.
- The ticket that uses a thing names the thing's ticket under Depends On.
- A thing several stories need is a small story of its own ([Work Tracking: Blocked Stories](work-tracking-blocked-stories.md)).
- The first of a kind gets a ticket before it, for the system of its kind, and a large set is split in two: a story for a few, then a story for the many ([A Few Before Many](../behavior/a-few-before-many.md)).
- A new thing or an addition found in the middle of a build becomes a ticket, and is never made on the side.

## Building The Thing

- The conductor starts a fresh agent for the thing, in the story's worktree and on its branch, one agent at work there at a time. The agent ends when its ticket is done, or goes on in [A Run Of One Kind](a-run-of-one-kind.md).
- The story's builder takes the tickets that use the thing, and reads its Done part first.
- The agent's brief holds the thing alone: its ticket, its references, and the pattern or the blueprint of its kind. The story around it stays out.
- What the story needs of the thing, such as a character that can sit and hand over a letter, stands in the thing's own acceptance criteria.
- The thing is checked by itself, in the styleguide, the test world or a test of its own, before anything uses it.

## Related

- [Design By Decomposition](../behavior/design-by-decomposition.md)
- [The Builder](the-builder.md)
- [The First Of A Kind Is Shown](the-first-of-a-kind-is-shown.md)
- [Writing A Ticket](writing-a-ticket.md)
- [Asset Layers](../gamedev/asset-layers.md)
- [UI Components First](../ui/ui-components-first.md)
