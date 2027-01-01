# The Pipeline Stands Before It Is Needed

A project gets a small pipeline early, shaped like the one it will go live with. The pipeline holds nobody up until there are users, and going live then adds a step in place of a rebuild.

## Why

A pipeline built in the week of the launch fails in the week of the launch. One that asks for reviews and waits before anybody uses the product only slows it down.

## From The Start

- One workflow with a job per check runs the project's own `ci:` scripts, the same ones an agent runs ([Thin Wrappers In CI And Hooks](../scripts/thin-wrappers-in-ci-and-hooks.md)).
- The workflow runs on a push to the trunk and on a pull request, so the checks have a name and a history on the day they become required.
- The pipeline runs on a clean machine, which shows what works on the developer's machine alone.
- A run that is paid for has a start and a limit of its own ([A Hosted Run Is Spending](a-hosted-run-is-spending.md)).
- A run follows the push and holds up no landing. A red run is a bug, and is fixed before new work lands.
- Every action is pinned to its commit, the workflow's token can only read, each job has a timeout, and a newer push cancels an older run.

## Ready For More

- The build is a job of its own that keeps its result. Every later step takes that result and never builds again, so what was tested is what goes live.
- Each place a build goes to has a name, such as `test`, `acceptance` and `live`, and one deploy script takes the name as its argument.
- What differs per place is configuration, read where the product runs. A place's secrets stand with that place alone ([Keep Secrets Away From Agents](../security/keep-secrets-away-from-agents.md)).
- The first deploy goes to `test`, by itself, after each green run on the trunk. The product is then deployed daily, long before anybody depends on it.
- Rolling back is the same script with an earlier build, and is tried once before the launch.

## Going Live

- The `live` step is added, and the project turns Guarded ([The Life Of A Branch](../git/the-life-of-a-branch.md#open-then-guarded)).
- The checks that ran all along become required. A required check never sits in a workflow that a path filter can skip, since a skipped workflow leaves it waiting forever. The condition goes on the job, where a skipped job counts as passed.
- One last job runs whatever happened before it, fails where any needed job failed, and is the check that is required. Jobs are then added and renamed without touching the protection.
- The changed workflow passes a run that ships nothing first ([A Changed Pipeline Is Tried Before It Gates](a-changed-pipeline-is-tried-before-it-gates.md)).

## Left Out Until It Hurts

- A matrix of versions, a cache, a preview per pull request and a dashboard wait until their absence costs something ([Defer Tooling Until The Cost Shows Up](defer-tooling-until-the-cost-shows-up.md)).
- A prototype nobody will deploy needs no pipeline.

## Related

- [A Check Reads The Note Of A Build](../tests/a-check-reads-the-note-of-a-build.md)
- [Branching](../git/branching.md)
- [Main Stays Green, Work Stays Clean](../commits/main-stays-green-work-stays-clean.md)
- [Keep Dependencies Current](keep-dependencies-current.md)
