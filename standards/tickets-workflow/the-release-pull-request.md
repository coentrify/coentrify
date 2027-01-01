# The Release Pull Request

Where a version goes live through a pull request the director merges, its text says what is in it: a short summary of what matters, above the commits that hold the rest.

## Why

Whoever merges a pull request wants to know what is merged, to answer "is that in yet?" later. A text that repeats the commits is noise, and the few lines that count drown in it.

## The Text

- The summary has a line per thing a user notices and per reported bug that is fixed, in the product's own words, the biggest first. Three to seven lines are usual.
- Each line is the text version of a proof, which stands in the ticket ([The Proof Ladder](../reporting/the-proof-ladder.md)).
- A line names its ticket, so the details are one step away.
- A migration, a new setting or anything else that has to happen by hand at the release is named under a heading of its own.
- What users told in their last test and will still meet is named under a heading of its own, each with its ticket ([User Test Files](../records/user-test-files.md#before-users-play-again)).
- Refactors, tests and tooling stay in the commits.
- Videos, questions and choices stay out. A question goes to the director by [What The Director Sees](what-the-director-sees.md).

## The Gate

- Nothing goes live, to a store branch the players are on say, before the director merges.
- The agent never merges the pull request, and never takes silence for a merge.
- The build behind the pull request is the build that goes live.
- A change that lands on the release branch later is worked into the summary in the same turn, where it belongs there.
- A remark in the review is feedback like any other, and its fix lands on the release branch.
- A fix for something broken in the live version is a pull request of its own.

## Example

> - The harbor is open, with two ships to board (FEAT-88)
> - Rain sounds different under a roof (FEAT-91)
> - Fixed: the inn door could close on the player (BUG-40)
>
> **By hand:** turn on cloud saves in the store's settings before the release.

## Related

- [What The Director Sees](what-the-director-sees.md)
- [Advanced Release Workflow](advanced-release-workflow.md)
- [Changelog Per Version](../records/changelog-per-version.md)
