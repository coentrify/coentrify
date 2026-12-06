# Commit Gate

The base script of a hook that refuses a commit an agent did not gate on its check, and its spec ([Gate Commits On Exit Codes](../../standards/commits/gate-commits-on-exit-codes.md), [Verify Staging Before Committing](../../standards/commits/verify-staging-before-committing.md)).

## The Base Script

- `tools/scripts/commit-gate.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `PreToolUse` hook on `Bash` that runs `node node_modules/coentrify/src/tools/scripts/commit-gate.mjs`. The hook reads the JSON Claude Code hands it, and a refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `commit-gate` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- Before every shell command an agent runs, where the agent's app supports such a hook.
- The hook reads the command and nothing else, and refuses it with a message that says what to do instead.

## What It Does

- The hook refuses a `git commit` or a `git tag` that runs right after a `;`.
- The hook refuses a `git commit` or a `git tag` that follows a check piped into `grep`, `tail` or `head` anywhere before it in the command, since the pipe hides the check's exit code, saved in a variable or not.
- The hook refuses a `git commit` that follows a `git add` in the same command, since the staged list was not read in between, apart from one form.
- The form names the same plain paths after `--` in the add and in the commit, joined by `&&` alone: `git add -- a b && git diff --cached --name-status && git commit -m ... -- a b`. The commit holds those paths alone, whatever else stands in the index, and a bad pathspec stops it at the add.
- A path in the form is plain: no quote, no glob, no folder ending in `/`, no `.` and no `..`, since each could stage more than its name says.
- The hook ignores what is quoted, a heredoc body, a command substitution and a comment, so a message with a `;` in it passes.
- A `git tag` that only lists tags passes, piped onward or not, a listing option such as `--sort` or `--contains` included.

## The Check

- `npm test && git commit -m x` passes.
- `npm test; git commit -m x` refuses.
- `npm test | tail -3 && git commit -m x` refuses.
- `npm test >check.log 2>&1; rc=$?; [ $rc -eq 0 ] && git commit -m x` passes.
- `npm test | tail -3; rc=$?; [ $rc -eq 0 ] && git commit -m x` refuses.
- `git add a && git commit -m x` refuses.
- `git add -- docs/a.md b.md && git diff --cached --name-status && git commit -m "docs: a" -- b.md docs/a.md` passes, the paths in any order.
- `git add -- a && git commit -m x`, `git add -- a b && git commit -m x -- a`, a folder `docs/`, a quoted glob, a `.`, `git add -A -- a`, a `;` between and a `||` between each refuse.
- `git commit -m "a; b"` passes.
- A commit message given in a heredoc that holds a `;` passes.
- `ls` passes.
- `ls; git tag -l` passes.
- `ls; git tag | sort` passes.
- `ls; git tag --sort=-v:refname` passes.
- `ls; git tag v1` refuses.
- Run through a linked folder, as a worktree's linked `node_modules` reaches it, the hook refuses `npm test; git commit -m x`.
