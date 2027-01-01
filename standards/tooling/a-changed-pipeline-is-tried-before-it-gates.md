# A Changed Pipeline Is Tried Before It Gates

A CI workflow that changed since the last release gates the next one only after a run of it passed on the source branch, with the file as it stands.

## Why

A job that runs for the first time on the release itself fails on the release itself, and the release waits on its repair.

## How To Apply

- The workflow takes a dispatch input that skips the upload or the deploy, so a trial run ships nothing.
- The trial runs on the branch the release comes from, once per change of the workflow.
- Each job carries a timeout measured on the trial, and a matrix stops at its first failure where the others prove nothing more.
- The release script compares the workflow file between the last release and the source. Where they differ, the script refuses until a successful run holds the same file.

## What It Fetches

An unchanged pipeline still breaks when something it fetches is gone. An old system's package server drops its packages while its index still names them, and every test of the product has passed.

- The outside addresses a release pipeline fetches from stand in one list: base images, packages, tools and the services it uploads to.
- As a release opens, and before its first long job, a script asks for each of them and names the one that gave no answer.
- The script asks for the thing itself, such as the package file, since an index can name what is no longer there.
- What an old system needs, and nobody promises to keep, is kept as a copy of the project's own.

## Related

- [The Pipeline Stands Before It Is Needed](the-pipeline-stands-before-it-is-needed.md)
- [Thin Wrappers In CI And Hooks](../scripts/thin-wrappers-in-ci-and-hooks.md)
- [Steam Pipeline](../steam/steam-pipeline.md)
- [Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)
