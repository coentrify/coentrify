# Branching

The branch shape a project's work lands in and its versions go live from, picked as a flavor. Trunk is the default.

## Why

Each shape fits a stage of a product, and a shape picked on purpose keeps the hooks, the pipeline and the agents in step.

## Flavors

- [Trunk](#trunk) - everything lands on main, and a version is a tag on main
- [Release Branches](#release-branches) - a version is cut from main and finished on a branch of its own
- [Environment Branches](#environment-branches) - the trunk is promoted through an acceptance branch to a live branch

## Choosing

- A project names its flavor in the decisions of its architecture doc ([Docs Folder Structure](../docs/docs-folder-structure.md)).
- `trunk` and `promoted` in `coentrify.json` carry the branch names the tools read.
- A project stays on Trunk until a pipeline deploys what it lands to users, or a store needs a branch per build ([The Life Of A Branch](the-life-of-a-branch.md#open-then-guarded)).
- A pipeline builds from the branches the flavor names, and never from a work branch.

## Trunk

- Every landing goes to main ([Parallel Agents](../tooling/parallel-agents.md#landing)).
- A version is the tag `v<version>` on main ([Changelog Per Version](../records/changelog-per-version.md)).
- Main is what goes out, so main stays green ([Main Stays Green, Work Stays Clean](../commits/main-stays-green-work-stays-clean.md)).
- `trunk` and `promoted` stay left out.

## Release Branches

- Every landing goes to main.
- When the director calls a version, `release/<version>` is cut from main.
- The version is accepted on the release branch's build, and a fix for it lands on the release branch and merges back into main.
- The version is tagged `v<version>` on the release branch, and goes out from that tag.
- A fix to a version that is out lands on its release branch, tagged as a patch, and merges back into main.
- `promoted` lists each release branch while it takes fixes, such as `["release/1.2"]`, so the pre-push hook lets it through.

## Environment Branches

- Every landing goes to the trunk, such as `develop`, named in `trunk`.
- The trunk is promoted to an acceptance branch, and the acceptance branch to the live branch, main.
- The acceptance branch is standing, such as `acc`, or one per version, `release/<version>`, as the [Advanced Release Workflow](../tickets-workflow/advanced-release-workflow.md) runs it.
- A promotion merges the branch before it, so the acceptance branch and main hold the trunk's commits.
- Main holds only what is live, tagged `v<version>`.
- A fix to what is live branches from main, merges into main tagged as a patch, and merges back into the trunk.
- `promoted` lists the acceptance branch and main, such as `["acc", "main"]`. A main that changes by pull request alone is left out.

## Related

- [The Life Of A Branch](the-life-of-a-branch.md)
- [Advanced Release Workflow](../tickets-workflow/advanced-release-workflow.md)
- [Adopt, Configure, Override](../architecture/adopt-configure-override.md)
- [Parallel Agents](../tooling/parallel-agents.md)
