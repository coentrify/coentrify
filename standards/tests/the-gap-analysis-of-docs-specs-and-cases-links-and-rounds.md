# The Gap Analysis Of Docs, Specs And Cases: Links And Rounds

How a line of the docs keeps the right test when its case moves, and how a reading too large for one go is picked up by the next agent. The analysis itself is in [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md).

## Why

A link to a test that exists looks the same as a link to a test that proves the line. In one reading of the weakest links, up to a third proved their use case only in part, and more than a third of those had their proof in another test already.

## When A Case Moves

- Each line of the use case is matched to a named test, never to a file alone. The question is which test fails when the line stops being true.
- The whole suite is searched for that test before a new one is written.
- The link follows the test that was found.

## A Reading In Rounds

- A script ranks the use cases by how few words their lines share with the titles of the linked tests, and the weakest are read first. Whether a test proves a line stays a judgment.
- The script stays in the project, never in a scratch folder. Beside it stands the list of what was read and when.
- A round starts with the first ones not read. The script leaves out what the list holds, and prints how many are left.
- A use case whose text changed after its reading comes back into the ranking.

## Related

- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
