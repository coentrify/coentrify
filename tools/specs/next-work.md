# Next Work

The base script that prints the work that waits for a builder in the order it is built, and its spec ([What Is Built Next](../../standards/tickets-workflow/what-is-built-next.md)).

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/next-work.mjs`, run from the root of a project on the tickets workflow, prints the line, a story or a ticket outside a story per place.
- The [Ready Work Gate](ready-work-gate.md#whose-turn) reads the same order, so a conductor never works it out by hand.
- A project that needs an order of its own marks `next-work` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What Is In Line

- A ticket with its go, no Proof in the working tree or on any branch, no agent, no `aside`, no Question and no To Refine.
- A story stands once, with its tickets left to build, and leaves the line while a builder holds one of them.
- A story whose page names a story under Depends On is in line once each ticket of that one is finished on the trunk, a rework apart.

## The Order

- `priority: now` with the director's log entry, or with `main is red`.
- A story with a finished ticket.
- The priority, medium where none is given.
- A story with a bug, before the rest.
- What the most stories wait on.
- The oldest go, by the log entry in the `go` field.
- A `now` that names no log entry counts as none, and the line says so.
- A ticket that is not small and does not say why keeps its place, marked `cut it first`.

## The Check

- Three tickets come in the order of their go, the newest last.
- A `now` with its entry comes first, then high, no priority and low. A bare `now` changes nothing and is named.
- A bug comes before a feature with the same go, and a story another one waits on before one nobody waits on.
- A story with two tickets stands once, by the better priority, and names both.
- A ticket at a builder, finished, aside, with no go or with a question is left out.
- A story comes free once its blocker is finished on the trunk, also where a rework of the blocker is open. A blocker finished on its branch alone still holds the story.
- A story that has begun comes before a new one of high priority, and after a red trunk.
- A large ticket keeps its first place and is marked to be cut.
- An empty line says that nothing waits.

## Related

- [Ready Work Gate](ready-work-gate.md)
- [Work Tags](work-tags.md)
