# The Release Pull Request

Where a version reaches its users through a pull request the director merges, the text of that pull request is what the director reads to decide. The text holds what the director will notice and what needs a decision, and fits a phone screen or two.

## Why

A list of commits tells the director nothing about the product. What the director cannot read in a minute is merged unread, and then the last gate before the users holds nothing back.

## The Text

- The overview video or a few captures open the text ([The Whole Is Looked At](../behavior/the-whole-is-looked-at.md)).
- What You Will Notice: a line per change a user sees, hears or feels, in the product's own words, the biggest first. "The harbor is open, with two ships to board."
- Try This First: one to three things to do, each a minute or less.
- What Could Be Off: what is unfinished, unproven or likely to break, and how it would show.
- Needs Your Decision: each choice with the agent's own pick. A choice that must be made before the merge says so.
- A part with nothing in it is left out, What Could Be Off aside, which says "nothing known".
- Refactors, tests and tooling get one line together, with a link to the changelog page.

## The Gate

- Nothing goes live, to a store branch the players are on say, before the director merges.
- The agent never merges the pull request, and never takes silence for a merge.
- The build behind the pull request is the build that goes live, so the director can play what is about to ship.
- A change that lands on the release branch after the text was written is worked into the text in the same turn.
- A remark in the review is feedback like any other: it becomes a ticket, and its fix lands on the release branch.
- A fix for something broken in the live version is a pull request of its own, with that one fix and one line on what was wrong.

## Example

> Version 0.8, with a two-minute video.
>
> **What you will notice**
> - The harbor is open, with two ships to board.
> - Rain now sounds different under a roof.
>
> **Try this first**
> - Walk from the inn to the harbor at night.
>
> **What could be off**
> - The second ship can clip through the pier in a storm. Seen once in forty runs.
>
> **Needs your decision**
> - The harbor music: calm or busy? I went with calm.
>
> Under the hood: faster loading and more tests, all on the changelog page.

## Related

- [What The Director Sees](what-the-director-sees.md)
- [Advanced Release Workflow](advanced-release-workflow.md)
- [Changelog Per Version](../records/changelog-per-version.md)
