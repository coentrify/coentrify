# Always Make No Mistakes: A Check That Misses Nothing

A gate or a check refuses where it saw nothing, read nothing or broke down, and never passes on it. When a mistake earns a check at all is in [A Rule Or A Check](always-make-no-mistakes-a-rule-or-a-check.md).

## Why

A gate that has stopped working looks exactly like a gate with nothing to refuse. Everybody goes on as if it stood.

## How To Apply

- A gate names what it needs to have seen, and refuses on a missing run as it does on a failed one, since an empty list of failures looks the same for a clean run and for none. The gate's test holds an empty record and a run stopped halfway.
- A gate is tried once on an input far larger than usual, and once on a crash of its own. A gate that breaks down refuses what it guards, or says so to somebody, since a hook that fails lets everything pass in silence.
- A check that reads a list kept by hand compares the list with the set it stands for, read at its source, and fails on a member the list leaves out. One left out on purpose stands in the list with its reason.
- A check that keeps a limit in a file keeps the number of things it looked at beside the limit, and refuses a run that looks at fewer until the change says why. A count also falls when the check went blind.
- Before a gate is built, its ticket names every command that refuses until the gated action is done. The gate lets the action through where one of them asks for it, with a test per pair.

## Related

- [Always Make No Mistakes: A Rule Or A Check](always-make-no-mistakes-a-rule-or-a-check.md)
- [Always Verify Before Reporting Done](always-verify-before-reporting-done.md)
