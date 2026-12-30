# The Gap Analysis Of Docs, Specs And Cases: Links And Rounds

How a line of the docs keeps the right test when its case moves or its test expects something else, and how a reading too large for one go is picked up by the next agent. The analysis itself is in [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md).

## Why

A link to a test that exists looks the same as a link to a test that proves the line. Read closely, many a linked test proves its use case only in part, and the missing proof often stands in another test already.

## When A Case Moves

- Each line of the use case is matched to a named test, never to a file alone. The question is which test fails when the line stops being true.
- The whole suite is searched for that test before a new one is written.
- The link follows the test that was found.

## When An Expectation Changes

- A commit that changes what a test expects reads every written case that links the test's file, and corrects each one that says the old thing in that commit. The link itself stays green, since the file is still there.
- `git grep -l "<the name of the test's file>" -- docs` lists those cases. Whether each still holds is a judgment.
- A page that tells the old behavior without linking the test is found by the words of that behavior ([Sync The Docs After Every Change](../behavior/sync-the-docs-after-every-change.md)).

## A Reading In Rounds

- A script ranks the use cases by how few words their lines share with the titles of the linked tests, and the weakest are read first. Whether a test proves a line stays a judgment.
- The script stays in the project, never in a scratch folder. Beside it stands the list of what was read and when.
- A round starts with the first ones not read. The script leaves out what the list holds, and prints how many are left.
- A use case whose text changed after its reading comes back into the ranking.

## Related

- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
