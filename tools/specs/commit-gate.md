# Commit Gate

The base script of a hook that refuses a commit an agent did not gate on its check, and its spec ([Gate Commits On Exit Codes](../../standards/commits/gate-commits-on-exit-codes.md), [Verify Staging Before Committing](../../standards/commits/verify-staging-before-committing.md), [Parallel Agents](../../standards/tooling/parallel-agents.md#worktrees)).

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
- The hook refuses a `git stash`, since a stash takes every uncommitted edit in the tree, another agent's included, and a conflict on its pop loses them. `git stash list` and `git stash show` pass.
- For the stash the hook reads the simple commands the command runs, a shell's `-c` script, an `eval`, a command substitution and a heredoc a shell runs included, and refuses one whose program is `git`, past its global options and a wrapper such as `env`, with `stash` as its subcommand.
- A command that only names a stash runs none, so an `echo`, a `grep` pattern, a commit message and a heredoc no shell runs pass.
- The refusal names Parallel Agents and the fix: `git show <rev>:<path>` for a file, `git worktree add <scratch folder> <rev>` for a whole state, removed after.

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
- `git stash`, `git stash pop`, `git -C x stash push`, `bash -c "git stash"`, `eval git stash`, `echo "$(git stash)"`, `env GIT_DIR=.git git stash` and `git stash` in a heredoc `bash` runs refuse, naming the fix.
- `git stash list`, `git stash show -p`, `echo git stash`, `grep -rn "git stash" docs`, `git commit -m "no git stash"`, a commit message in a heredoc that names it, and `gh issue create --body "$(cat <<'EOF' ... EOF)"` naming it pass.
