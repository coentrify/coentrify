# Hook Scripts Check

The base script that names the npm scripts a git hook calls that the branch lacks, and its spec ([Parallel Agents: Shared Hooks](../../standards/tooling/parallel-agents-shared-hooks.md)).

## The Base Script

- `tools/scripts/hook-scripts-check.mjs` in the installed package is the check, called with the hook it stands in. As the first step of a hook that worktrees share, it is run by the packages of the main checkout, which stand beside the hook: `node "$(dirname "$0")/../node_modules/coentrify/src/tools/scripts/hook-scripts-check.mjs" "$0" || exit 1`.
- An update brings every change to the check. A project that needs a check of its own marks `hook-scripts-check` as `customized` under `checks` in `coentrify.json`, and an update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Reads

- The check reads each script the hook runs by `npm run`, `pnpm run` or `yarn run`, and `test` and `start` by their own names, wherever it stands in the hook, a condition included.
- The scripts are held against `package.json` in the folder the hook runs in, the root of the worktree.
- A script behind `--if-present`, one in another package or after a `cd`, one a variable names, and what stands in a comment or in quotes are left out.

## What It Does

- With every script there the check says nothing.
- A missing script refuses with its name, since `npm run --silent` fails on one without a word.
- Where the trunk holds the script, the refusal gives the commands that bring it: the change saved as a patch in the scratch folder, the rebase, and the patch put back.
- Where the trunk lacks it too, the refusal says to add the script or to take the line out of the hook.
- A call with no hook, or with a file that is not there, exits 2 and says how the check is called.

## The Check

- A worktree on an older commit, with the main checkout's hook calling a script it lacks: the commit refuses, names that script alone and gives the commands. After those commands the change is back, and the commit goes through.
- `npm run gone`, with `--silent`, `-s` or `-- --staged`, by `pnpm` or `yarn`, behind `&&` and in an `if` refuse. `npm run lint` where the script is there, a comment, an `echo`, `--if-present`, `--prefix app`, `cd app &&` and `npx` pass.
- A script neither branch holds refuses with no word of a rebase.
