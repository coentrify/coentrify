# A Changed Pipeline Is Tried Before It Gates

A CI workflow that changed since the last release gates the next one only after a run of it passed on the source branch, with the file as it stands.

## Why

A job that runs for the first time on the release itself fails on the release itself, and the release waits on its repair.

## How To Apply

- The workflow takes a dispatch input that skips the upload or the deploy, so a trial run ships nothing.
- The trial runs on the branch the release comes from, once per change of the workflow.
- Each job carries a timeout measured on the trial, and a matrix stops at its first failure where the others prove nothing more.
- The release script compares the workflow file between the last release and the source. Where they differ, the script refuses until a successful run holds the same file.

## Related

- [The Pipeline Stands Before It Is Needed](the-pipeline-stands-before-it-is-needed.md)
- [Thin Wrappers In CI And Hooks](../scripts/thin-wrappers-in-ci-and-hooks.md)
- [Steam Pipeline](../steam/steam-pipeline.md)
- [Always Verify Before Reporting Done](../behavior/always-verify-before-reporting-done.md)
