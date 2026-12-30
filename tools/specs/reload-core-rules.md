# Reload Core Rules

The base script of a hook that puts the plan and the Core Rules back in context after a compaction, and its spec ([Reload The Standards After Compacting](../../standards/behavior/reload-the-standards-after-compacting.md)).

## The Base Script

- `tools/scripts/reload-core-rules.mjs` in the installed package is the hook for Claude Code. Claude Code reads its entry point again after a compaction, its imports included, so it needs the hook only where the entry point does not import the plan and the Core Rules. Such a project wires it in `.claude/settings.json` as a `SessionStart` hook on `compact` that runs `node node_modules/coentrify/src/tools/scripts/reload-core-rules.mjs`. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `reload-core-rules` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- When a session starts again after a compaction, where the agent's app supports such a hook and does not read the entry point again by itself.

## What It Does

- The hook reads the index, `standards/overview.md` unless the project keeps it elsewhere.
- The hook prints the plan first, `plan.md` in the development docs, where the project has one ([The Plan Page](../../standards/behavior/the-plan-page.md)).
- The hook prints the standards that the Core Rules section of the index links to, in full and in order, while they fit under the 10,000 characters of a hook's output that Claude Code adds to the context. A longer output reaches the agent as a preview of its start, and nothing asks the agent to open the rest.
- The hook then names every Core Rule it did not print by its path, with the order to read each in full now, in order, before going on, so a rule is never printed cut and never lost silently.
- The whole output, its list of paths included, stays under the cap, so one hook carries any number of Core Rules.
- The hook skips a link to a file that is not on disk.
- The hook prints nothing, and still succeeds, when the project has no index.

## The Check

- With an index that links three Core Rules, the hook prints all three in order, and no list of paths.
- With coentrify's own Core Rules, the output stays under 10,000 characters, and each rule is either printed whole or named by its path.
- With a first Core Rule past the cap, the hook prints neither rule and names both by their paths, in order.
- With a plan, the hook prints it before the first rule, and names it first by its path where it is past the cap.
- With one of three linked Core Rules missing on disk, the hook prints the other two.
- Without an index, the hook prints nothing and exits 0.
