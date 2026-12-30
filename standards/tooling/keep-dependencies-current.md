# Keep Dependencies Current

A project runs the current majors of its dependencies, updated in small steps as they come.

## Why

Updates left to pile up arrive as one large migration, and a tool that a dependency outgrew breaks without a word.

## How To Apply

- Dependabot, or the platform's equivalent, watches every ecosystem the project uses, such as npm and GitHub Actions, weekly.
- Patch and minor updates land as they come, once the checks pass, grouped per ecosystem to keep the noise down.
- A new version waits a few days before it lands, through Dependabot's `cooldown`, 3 days by default, and npm's `min-release-age`, since a hijacked release is mostly found within days.
- A major update is a change of its own: its migration guide is read, the code follows it, and the full checks run.
- A security advisory of high or critical severity, as `npm audit --audit-level=high` reports it, is fixed at once, without the wait.
- Before a version is called, the outdated list, such as `npm outdated`, is read, and each major behind is updated or filed as debt.

## Related

- [A Library Is Picked For A Need](a-library-is-picked-for-a-need.md)
- [Node Versions](node-versions.md)
- [Pre-Empt Recurring Code-Review Nits](../code/pre-empt-recurring-code-review-nits.md)
- [Verify APIs Against Docs And The Installed Artifact](../behavior/verify-apis-against-docs-and-the-installed-artifact.md)
