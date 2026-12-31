# Test Design: Picking Inside A List

A file that lists many independent things is picked entry by entry: a changed entry asks for the checks of that entry and of what rests on it. The rest of the pick is in [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md#the-pick).

## Why

One word added to a few entries of a shared list can rebuild and test everything the list names, for twenty minutes and nothing found.

## The Entry

- The list is compared with its state before the change, and only entries that changed pick.
- A field no check and no build reads picks nothing.
- An entry that is content, such as a quest or a price, picks the rules its list is held to and no case ([Test Design: A Test Holds A System](test-design-a-test-holds-a-system.md)).
- A field everything rests on picks everything, and is named as such beside the list.
- A table of the checks themselves, such as the files each one reads, is a list like any other: the entry of another check undoes no pass, the check's own entry undoes its pass, and a changed rule in the file undoes them all.
- A part of the file the comparison cannot place picks as the whole file, so a gap costs time and never skips a check.

## The Proof

- The short pick is held against the long one on past changes, with a fault planted that only the long one was known to find.

## The Sweep

- Once a phase, or when landings feel slow, the files are ranked by how often they changed times how long the checks they picked ran.
- The top of that list is the next piece of work.

## Related

- [Test Design: Picking Inside A File](test-design-picking-inside-a-file.md)
- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)
