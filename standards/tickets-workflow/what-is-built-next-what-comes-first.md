# What Is Built Next: What Comes First

When the director says what matters most, the words become a short list the scripts read. Builders work on that list before anything else, in its order. The rest of the order is in [What Is Built Next](what-is-built-next.md).

## Why

A director says that the core of the product comes first, and the agent agrees and writes it down. A week later a builder is at work on a toggle nobody missed, since the script that picks the next work never heard of it. Each pick was sensible by itself, and together they look random.

## The List

- The list stands in `docs/development/roadmap.md` under `## First`, opened by a link to the log entry of the director's words.
- Each line is one part, numbered in order, with a name in the words of the product and the tickets, stories or epics it needs.
- Three to five parts are enough. A list of everything puts nothing first.

```
## First

From [what the director said](/records/log/2026-10-23#1405).

1. Paying works from start to finish: [STORY-12](/stories/STORY-12), [BUG-31](/bugs/BUG-31)
2. Finding an old order: [EPIC-4](/epics/EPIC-4)
```

## Writing It

- Words that weigh one part of the product against another change the list in the same turn: "I mostly missed", "that matters more", "why are we on this".
- The conductor weighs such words as a signal, adds what the parts need, and plays the new list back in a line.
- A part leaves the list once it does what the director asked for, seen in the product.
- With an empty list the phase's goal decides ([Work Tracking: Phases](work-tracking-phases.md)), and the conductor proposes the next parts.

## What It Does To The Line

- Work of the list comes right after what is asked for now, ahead of a story that has begun and of any priority. In a project some weeks old nearly every story has begun, so that alone says little.
- What a part waits on goes first with it, wherever it is filed.
- A wish that comes in between is filed and waits, however small it is. The reply says after which part it comes.
- What is at work when the list changes is finished or rounded off, and takes no new ticket beside the list.

## When Too Little Of It Is Ready

- Free places with too little of the list ready are the moment other work slips in. Making the list's next tickets ready is then the first work: cut them, answer what they ask, give them their go.
- Only the places left after that take the next in line.

## The Check

- Next Work, a base script in the tools, puts the list first, names the part each place belongs to, and names the tickets to make ready where too few are ([Next Work](../../tools/specs/next-work.md#what-comes-first)).
- The Ready Work Gate refuses a builder on anything else while a part of the list waits in line ([Ready Work Gate](../../tools/specs/ready-work-gate.md#whose-turn)).
- Neither can tell whether the list still says what the director means. The conductor reads it again whenever the director asks what is being worked on.

## Related

- [What Is Built Next](what-is-built-next.md)
- [The Work Goes On By Itself](the-work-goes-on-by-itself.md)
- [Feedback Starts A Dive](../behavior/feedback-starts-a-dive.md)
