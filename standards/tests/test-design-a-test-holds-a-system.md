# Test Design: A Test Holds A System

A test holds how a system of the product works. The content that runs on the system, such as a quest, a level, an item, a text or a price, gets no test of its own. The rest of test design is in [Test Design](test-design.md).

## Why

Forty quests run on one quest system. A test per quest says forty times that the system works, and turns red with nothing broken on the day a reward goes from 40 gold to 50.

## System And Content

- A system is what the product does: a step is counted, a reward is paid, a door opens.
- Content is what somebody wrote, drew or set for it: the text of a quest, its steps, its reward.
- One question tells them apart: could it change because somebody prefers it another way, with nothing broken? Then it is content.
- An entry that does something no other entry does, such as a machine with a move of its own, brings a piece of system along. That piece gets its case, and the rest of the entry gets none.
- The piece is built for the whole kind, whoever has it first ([A Rule Holds For All Of Its Kind](../behavior/a-rule-holds-for-all-of-its-kind.md)).

## The Case

- A case runs on an entry made for the test, which holds only what the case needs, such as a quest of one step ([Test Design: Records Come From The Product](test-design-records-come-from-the-product.md)).
- A case names no entry of the product, and expects no text, price or number of its content.
- A new entry brings no new case. Where the system cannot carry the entry, the gap in the system gets the case.

## What Content Is Held To

- A rule every entry obeys, such as a reward that exists, belongs to the system. One check reads all entries as data, starts nothing, and names the entry that breaks the rule.
- What one step leaves for the next is such a rule ([A Whole Is Proven By Its Parts And Their Gaps](a-whole-is-proven-by-its-parts-and-their-gaps.md#the-gap)).
- A change to content alone plays these rules and no case ([Test Design: Picking Inside A List](test-design-picking-inside-a-list.md)).
- Whether content is good is seen by whoever looks at it or plays it, and no test says so.

## Related

- [Systems Stand Apart From What Shows Them](../architecture/systems-stand-apart-from-what-shows-them.md)
- [Test Design: The Pyramid](test-design-the-pyramid.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [A Run Of One Kind](../tickets-workflow/a-run-of-one-kind.md)
