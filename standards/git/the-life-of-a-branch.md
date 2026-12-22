# The Life Of A Branch

Every kind of branch has a moment it goes, and the branches that stay are the ones to protect once users run what they hold.

## Why

Branches nobody deletes pile up by the hundred, and a branch somebody still needs hides among them. A rule that deletes whatever is merged takes the standing ones too.

## When A Branch Goes

- A work branch goes once it has landed ([Parallel Agents](../tooling/parallel-agents.md#cleanup)).
- A version branch goes in the release itself, once its version is tagged and its commits are in main. The tag holds all the branch held.
- A release branch stays while its version takes fixes, and goes once the next version replaces it.
- A hotfix branch goes once it is merged into main and back into the trunk.
- A bot's branch goes when its pull request is merged or closed.
- A standing branch, such as main, `develop` or `acc`, never goes.

## Deleting

- A branch is read as merged by its content, since a squash or a rebase leaves other commits behind.
- Each branch is deleted by its name, at the commit that was checked, and never by a pattern.
- The host's setting that deletes a branch once its pull request is merged is on, such as GitHub's "Automatically delete head branches". Branches merged without a pull request are the release's own to delete.
- An agent whose access refuses the deletion says so and gives the director the list.

## Open, Then Guarded

A project is Open until a pipeline deploys what a branch holds to its users, and Guarded from then on.

- Open: agents push main directly. Force pushes to main and its deletion are blocked, which gets in nobody's way.
- Guarded: main changes by a pull request alone, with the pipeline's checks required.
- An agent may merge a pull request into main once the checks pass, for a version the director called. A project where the director merges says so in its decisions, and follows [The Release Pull Request](../tickets-workflow/the-release-pull-request.md).
- Going Guarded comes with the Environment Branches flavor, so agents keep landing the way they did, on `develop` in place of main ([Branching](branching.md#environment-branches)).
- `trunk` in `coentrify.json` then names `develop`, and `promoted` leaves main out, so the pre-push hook refuses a push of main before the host does.
- An agent often works under the director's own account, which the host may let past every rule. The setting that holds admins to the rules as well is on.
- Protection can need a paid plan on a private repository. Where the host offers none, the pre-push hook holds the rule alone, and the decisions say so.

## Related

- [Branching](branching.md)
- [The Pipeline Stands Before It Is Needed](../tooling/the-pipeline-stands-before-it-is-needed.md)
- [Advanced Release Workflow](../tickets-workflow/advanced-release-workflow.md)
