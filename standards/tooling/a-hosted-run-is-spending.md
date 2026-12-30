# A Hosted Run Is Spending

A run on a hosted machine that is paid for, in money or out of a monthly allowance, starts at one agreed moment, and an agent starts no extra run without the director's go.

## Why

A few release runs started by hand can use up a month's free storage and most of its free minutes in two days, and the first anybody hears of it is a warning mail.

## The Start

- Each workflow has one agreed moment that starts it, such as a push to the trunk or a landing on the release branch, and the project's docs name that moment.
- A manual start stays for what needs one, such as a release on the director's word or a rollback.
- An agent starts a run by hand only on the director's go for that run. A failed run is read before it is started again.
- A build for a check is made on the machine at hand.

## Before A Run

- What is left of the month's minutes and storage is read before a workflow's first run and before a run started by hand.
- A run that would go past what is left waits for the director, who is told what it would use.

## Stored Builds

- A stored build is deleted after a few days, by the retention the workflow sets, since storage is billed for as long as a build stands.
- A build that is live, and the one before it, are kept where a rollback finds them.
- A file only the next job needs is dropped once that job has it.

## In Proportion

- A run that costs nothing, such as one on a public repository's free machines, needs no go.

## Related

- [Paid Generation Is Spending](paid-generation-is-spending.md)
- [The Pipeline Stands Before It Is Needed](the-pipeline-stands-before-it-is-needed.md)
- [A Changed Pipeline Is Tried Before It Gates](a-changed-pipeline-is-tried-before-it-gates.md)
- [Defer Tooling Until The Cost Shows Up](defer-tooling-until-the-cost-shows-up.md)
