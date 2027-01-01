# Work Never Waits For A Release

Work lands in its turn until the director says a word to stop. A release that comes near is no reason to hold work back, and no ticket is ruled out of a release ahead of time.

## Why

A conductor that hears of a release starts to protect it, and tells its builders to land afterward. The release then goes out with less than was ready, and the director, who decides what a release holds, finds out too late.

## How To Apply

- What has landed when the director calls a version is in it, and the rest goes into the next one.
- A brief never ties its work to a coming release, such as "this lands after the release" or "not for this version".
- Only the director's words hold work back: one of [The Words To Stop](the-conductor.md#the-words-to-stop), or a ticket the director put behind the release. The brief then cites the log entry on that line.
- Work that looks risky close to a release is named to the director once, with what could go wrong, and goes on meanwhile. What nobody can reach yet lands closed off ([Landing Parts Of A Story](../git/landing-parts-of-a-story.md#what-can-land)).
- Under the [Advanced Release Workflow](advanced-release-workflow.md) a version is accepted on a branch of its own, and everything else goes on landing beside it.

## The Check

- The Brief Check, a base script in the tools, refuses a builder's brief with a sentence that ties its work to a release and cites no log entry ([Brief Check](../../tools/specs/brief-check.md#a-coming-release)).

## Related

- [What Is Built Next](what-is-built-next.md)
- [Ready Work Goes First](ready-work-goes-first.md)
- [The Work Goes On By Itself](the-work-goes-on-by-itself.md)
- [Agent Roles](agent-roles.md#every-brief-says)
