# Somebody Else Tests The Work

Whoever makes something never signs it off. A design is built by another agent than its designer, and what is built is tested by a fresh agent, the tester, before it lands.

## Why

A maker tests what was built, by the route it was built for. Somebody else tries what a user would, and finds the step the maker never thought of.

## What The Tester Gets

- The need, the acceptance criteria with their tests ([The Test Comes Before The Work](../behavior/the-test-comes-before-the-work.md)), the entry points, and the product running ([The Ask Is Worked Out First](../behavior/the-ask-is-worked-out-first.md)).
- The builder's report, its Done part and its reasons stay out until the tester has given its own findings.
- What a person will see gets its cold look first, before the tester reads the criteria ([A Cold Look Judges The Result](../behavior/a-cold-look-judges-the-result.md)).

## What The Tester Does

- Uses the work the way its user does, with real input, from each entry point: a page through the screen, a service through its calls.
- Tries the criteria one by one, a remark of the director's against its quote, then what the criteria leave out: the wrong input, the step back, the double click, the empty and the full state.
- Reads the change for what use cannot show: an access check left out, a case no test holds, a test of what another one holds, a standard not followed, those of the ticket's tags first.
- Returns pass or fail per criterion and each finding with the steps that show it. A finding nobody can repeat is a doubt, named as one.
- A finding that harms the user, their data or main holds the landing, though every criterion passes. Any other is fixed or filed ([Building A Ticket](building-a-ticket.md#a-ticket-lands-right)).
- Changes nothing. A fix is the builder's, and the tester tries it again after.

## When

- A new thing is tested by itself, before anything uses it ([Making And Using Are Separate Tickets](making-and-using-are-separate-tickets.md)).
- A story is tested once as a whole, before its last landing, by one tester.
- A part that lands before its story is tested for what it changes ([Landing Parts Of A Story](../git/landing-parts-of-a-story.md)).
- A change that the checks prove by themselves, such as a line of copy or a renamed variable, needs no tester.

## A Risky Story

- A story is risky when it touches the user's data, money, a migration or code that runs alongside other code.
- The tester of a risky story is told to break the change, and reruns the proof on the real surface.
- The conductor reruns each finding's command before the story lands.

## Related

- [Agent Roles](agent-roles.md)
- [The First Of A Kind Is Shown](the-first-of-a-kind-is-shown.md)
- [Building A Ticket](building-a-ticket.md)
- [Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)
