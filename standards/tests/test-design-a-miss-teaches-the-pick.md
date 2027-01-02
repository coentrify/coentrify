# Test Design: A Miss Teaches The Pick

A check that turns red on main although the landing's own pick left it out teaches the pick that pair, so the same change picks the check the next time. The pick itself is in [Run What A Change Reaches](test-design-run-what-a-change-reaches.md).

## Why

A changed file and the check it breaks often share no reference, and what ties them is a place, a number or the order of a list: a warehouse gets new opening hours, the check of the delivery dates fails, and neither file names the other. Mended by hand in the picker's code, each break is mended for itself, and the next one comes through all the same.

## Finding The Landing

- A miss shows at the next change whose pick holds the check, since no run plays every case ([Test Design: The Pyramid](test-design-the-pyramid.md#what-plays)). The check then turns red on main as well, without that change.
- A check that turns red on main is played on the landings since its last pass, halving them each time, until the landing that turned it red is known.
- A check that turns red by itself, with no landing that explains it, is an unsteady case and no pair ([Building A Ticket](../tickets-workflow/building-a-ticket.md#definition-of-done)).

## The Pair

- Where that landing's pick had left the check out, the script writes a pair for each changed file into a file the pick reads beside the reference graph: the changed file, the check and the landing.
- The mend strikes the files of that landing that had no part in the break.
- A pass carried across a rebase reads the pairs as the pick does.
- A pair leaves once the reference graph reaches the check by itself, or once its file or its check is gone.
- A check that walks over everything of a kind is picked by everything it walks over, read from what the check builds and never from a depth of references.
- The replay over past landings shows what the pairs cost.

## The Check

- A landing whose change breaks a check outside its pick yields the pair, and the next change to that file picks the check.
- A red check the pick had named yields no pair.
- A pass is not carried across a change to a file paired with its check.
- A pair whose check the graph reaches is dropped.
- A check that walks over everything of a kind is picked by a file far from the check's own script.

## Related

- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md)
- [Landing](../../tools/specs/landing.md)
