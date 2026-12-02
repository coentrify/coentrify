# Reload Core Rules

A spec for a hook that puts the Core Rules back in context after a compaction ([Reload The Standards After Compacting](../../standards/behavior/reload-the-standards-after-compacting.md)).

## Where It Runs

- When a session starts again after a compaction, where the agent's app supports such a hook and does not read the entry point again by itself.

## What It Does

- The hook reads the index, `standards/overview.md` unless the project keeps it elsewhere.
- The hook prints every standard that the Core Rules section of the index links to, in full and in order.
- The hook skips a link to a file that is not on disk.
- The hook prints nothing, and still succeeds, when the project has no index.

## The Check

- With an index that links three Core Rules, the hook prints all three in order.
- With one of three linked Core Rules missing on disk, the hook prints the other two.
- Without an index, the hook prints nothing and exits 0.
