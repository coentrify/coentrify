# Test The System Behind A Mock

A system that a mock stands in for gets a spec test of its own. Where no test can run, as with a third-party API, a spec and recorded manual tests are the proof.

## Why

A test against a mock says nothing about the system behind it.

## How To Apply

- The system is tested against its own spec, apart from the tests that run on the mock.
- The spec follows the [Feature Spec Template](../docs/feature-spec-template.md): use cases with stable ids.
- Every manual run gets a dated page in `docs/records/manual-tests/`, named `<date>-<system>.md`.
- A manual run's page lists the ids that were run, each with its outcome.

## Sample Output

- Sample output of another program, such as a line of a log, is a mock as well. A test takes its sample from a real run of that program, never from memory.
- A new check runs once on the real project before it is trusted. What it finds is held against what is known to be there, and the report names how many it found.

## Related

- [Develop Against Mocks](../tooling/develop-against-mocks.md)
- [Test Design](test-design.md)
- [Playtest Files](../records/playtest-files.md)
- [Docs Folder Structure](../docs/docs-folder-structure.md)
