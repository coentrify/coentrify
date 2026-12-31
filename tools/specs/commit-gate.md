# Commit Gate

The base script of a hook that refuses a commit an agent did not gate on its check, and its spec ([Gate Commits On Exit Codes](../../standards/commits/gate-commits-on-exit-codes.md), [Verify Staging Before Committing](../../standards/commits/verify-staging-before-committing.md), [Parallel Agents](../../standards/tooling/parallel-agents.md#worktrees)).

## The Base Script

- `tools/scripts/commit-gate.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `PreToolUse` hook on `Bash` that runs `node node_modules/coentrify/src/tools/scripts/commit-gate.mjs`. The hook reads the JSON Claude Code hands it, and a refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `commit-gate` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- Before every shell command an agent runs, where the agent's app supports such a hook.
- The hook reads the command, and for a commit, a tag or an issue at the source the transcript its input names, and refuses with a message that says what to do instead.

## What It Does

- The hook refuses a `git commit`, a `git tag` or a `git push` that runs right after a `;`, since it then runs whatever the check before it said.
- The hook refuses a `git commit`, a `git tag` or a `git push` that follows a check piped into `grep`, `tail` or `head` anywhere before it in the command, since the pipe hides the check's exit code, saved in a variable or not.
- A command in the body of a condition hangs on its condition, one in the body of a loop on what the loop hangs on, and one in an arm of a case on its pattern. A group, a subshell and a function change nothing, so the two refusals hold inside each of them.
- The hook refuses a `git commit` that follows a `git add` in the same command, since the staged list was not read in between, apart from one form.
- The hook refuses a commit or a tag sent in one batch after a call that can change something: a shell command, an edit or a write. The calls of one batch share their message's id in the transcript, and the hook finds its own call there by `tool_use_id`.
- The transcript is read from its end, and only as far back as the batch, so its length never stops the hook.
- A hook that breaks down refuses every command that may commit, tag, push or stash, and names the crash. What it had found before the crash refuses by itself.
- A call that only reads, such as a file read, and a call that stands after the commit in its batch pass. A call the hook cannot find in the transcript passes too, so another agent's calls never refuse it.
- The form names the same plain paths after `--` in the add and in the commit, joined by `&&` alone: `git add -- a b && git diff --cached --name-status && git commit -m ... -- a b`. The commit holds those paths alone, whatever else stands in the index, and a bad pathspec stops it at the add.
- A path in the form is plain: no quote, no glob, no folder ending in `/`, no `.` and no `..`, since each could stage more than its name says.
- A push that sends no commit, by `--delete` or `--dry-run`, passes.
- The hook ignores what is quoted, a heredoc body, a command substitution and a comment, so a message with a `;` in it passes.
- A `git tag` that only lists tags passes, piped onward or not, a listing option such as `--sort` or `--contains` included.
- The hook refuses a `git stash`, since a stash takes every uncommitted edit in the tree, another agent's included, and a conflict on its pop loses them. `git stash list` and `git stash show` pass.
- For the stash the hook reads the simple commands the command runs, a shell's `-c` script, an `eval`, a command substitution, a heredoc a shell runs and the body of a loop, a condition or a group included, and refuses one whose program is `git`, past its global options and a wrapper such as `env`, with `stash` as its subcommand.
- A command that only names a stash runs none, so an `echo`, a `grep` pattern, a commit message and a heredoc no shell runs pass.
- The refusal names Parallel Agents and the fix: `git show <rev>:<path>` for a file, `git worktree add <scratch folder> <rev>` for a whole state, removed after.

## Behind A Wrapper

- A program that runs the command after it changes nothing of what the hook says: `env`, `sudo`, `doas`, `nice`, `ionice`, `timeout`, `nohup`, `setsid`, `stdbuf`, `flock`, `time`, `caffeinate`, `xargs`, `exec` and `command`, one behind another too.
- The hook passes over the options of each with the value they take, such as the number of `nice -n 10`, and over what the program reads before the command, such as the duration of `timeout 60`.

## A Command Nobody Can Read

- A variable the command sets itself is filled in, with each value it can have, so `x=stash; git $x` and a `for` over three names are read like the commands they run.
- A git command whose name only the run knows, such as `git $1` or `git "$(cat verb)"`, refuses, and the refusal says to write the command out. A variable among its arguments passes.

## Skipped Hooks

- The hook refuses a commit, a merge or a push that skips the repository's own hooks: `--no-verify` and its short forms, the last of `--no-verify` and `--verify` deciding, `git commit -n`, in a cluster such as `-qn` too, another `core.hooksPath` by `-c` or `--config-env`, and `HUSKY=0`.
- The value of an option is no flag, so a message `-n` passes, and so do `git push -n`, a dry run, and `git log -n 3`.
- The refusal says what to do instead: read the red check and mend it, or tell the conductor or the director where the check is wrong ([Gate Commits On Exit Codes: Scripts And Hooks](../../standards/commits/gate-commits-on-exit-codes-scripts-and-hooks.md#through-the-hooks)).

## A Script File

- The hook opens a script file the command runs, by a shell, by `source` or by its own path, and refuses one that makes a commit, a tag, a push or a stash, naming the file and what it makes.
- A file git holds as it stands passes, since somebody read it when it was committed. The same file changed and not committed refuses.
- A file past 64 KB, one in `node_modules`, one in another language, and one that makes a repository of its own by `git init` or `git clone` pass.
- A script started by another script goes unread, so the repository's own hooks hold what a hook can hold.

## Another Agent's Folder

- The hook refuses a `switch`, a `checkout`, a `rebase`, a `reset`, a `restore` or a `clean` in another worktree of the repository, by `-C` or after a `cd`, while that worktree holds uncommitted files, untracked ones included.
- The main session's own folder is the one the session started in. An agent's own is the worktree it stands in. An agent that shares the main checkout is not held, since nothing says which folder is its own.
- A worktree with nothing uncommitted passes, and so do a dry run, `--abort` and `--continue`.
- The refusal names the folder, its branch, its files, and the fix: a folder of one's own with `git worktree add`, or a commit first where the work is one's own ([Parallel Agents](../../standards/tooling/parallel-agents.md#worktrees)).

## An Issue At The Source

- An issue at the source that `coentrify.json` names is public the moment it is created, so what was searched before it has to be read first ([File A Change With Coentrify](../../standards/behavior/file-a-change-with-coentrify.md)).
- The hook refuses a command that creates one after any other command, by `gh issue create` or by a `gh api` call that sends something to the source's `issues`. A `cd`, a variable set and another such issue before it pass, and so does what feeds the command through a pipe or a substitution.
- The hook refuses such a command sent in one batch after any other call, one that only reads included.
- An issue elsewhere, a list of issues and a comment on one pass.

## Autostash

- The hook refuses the same stash when autostash makes it, read in the simple commands the command runs, as for `git stash`.
- `--autostash` on `git rebase`, `git pull` and `git merge` refuses, the last of `--autostash` and `--no-autostash` deciding.
- `rebase.autoStash` or `merge.autoStash` turned on by `-c` or `--config-env` refuses, a key in any letter case.
- A `git config` that sets either key refuses, in the legacy form and as `git config set`, unless the value is false. A read, an unset and a false value pass.
- A rebase, a pull or a merge in a checkout whose config turns its key on refuses, unless it passes `--no-autostash` or `-c` with the key false. A pull reads both keys.
- The checkout is the folder in the hook's input, `cwd`, or the hook's own folder, moved by any `-C` the command passes.
- A `--continue`, `--abort`, `--skip` or `--quit` makes no new stash and passes.
- The refusal names Parallel Agents and the fix: commit the change first, or set it aside in a scratch worktree, and run on a clean tree, with `--no-autostash` where the config turns autostash on.

## The Check

- `npm test && git commit -m x` passes.
- `git commit -m x` in one batch after `git add -- a`, or after an edit, refuses, the earlier call's result there or not. The same commit in a message of its own, first in its batch, after a file read, or missing from the transcript passes, and so does `git tag -l` after an add.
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
- `npm test; git push origin main`, `npm test | tail -3 && git push origin main` and `npm test; git -C app push` refuse. `npm test && git push origin main`, a `--delete` and a `--dry-run` after a `;` pass.
- A commit in one batch after an edit refuses at the end of a transcript of 540 MB.
- A transcript that cannot be read refuses `git commit -m x` with the crash named, and passes `ls`.
- Run through a linked folder, as a worktree's linked `node_modules` reaches it, the hook refuses `npm test; git commit -m x`.
- `git stash`, `git stash pop`, `git -C x stash push`, `bash -c "git stash"`, `eval git stash`, `echo "$(git stash)"`, `env GIT_DIR=.git git stash` and `git stash` in a heredoc `bash` runs refuse, naming the fix.
- `npm test; for f in a b; do git push origin $f; done`, `npm test; { git commit -m x; }`, `npm test; (git commit -m x)`, `for f in a b; do npm test; git commit -m x; done` and `case $a in x) npm test; git commit -m x;; esac` refuse. `if npm test; then git commit -m x; fi`, `npm test && for f in a b; do git push origin $f; done` and `for i in 1 2 3; do git push origin main && break; sleep 2; done` pass.
- `for x in 1; do git stash; done`, `if ls; then git stash; fi`, `x=stash; git $x` and `for x in list pop; do git stash $x; done` refuse, and `x=list; git stash $x` passes.
- `git $1`, `g() { git -C app "$@"; }; g status` and `x=$(cat verb); git $x` refuse, and `git log $1` passes.
- `git commit --no-verify`, `-n`, `-qn`, `-anm x` and `--no-veri`, `git push --no-verify`, `git merge --no-verify`, `git -c core.hooksPath= commit`, `git --config-env=core.hooksPath=NONE commit` and `HUSKY=0 git commit` refuse. `git push -n`, `git log -n 3`, `git commit -m -n`, `git commit -mn`, `git commit --no-verify --verify` and `git commit -m x -- -n` pass.
- `nice -n 10 git commit -n -m x`, `timeout 60 git push --no-verify origin main` and `sudo -u me git commit -n -m x` refuse. Behind each of the three wrappers, `git status` and a commit after `npm test &&` pass, and a commit or a push after `npm test;` or `npm test | tail -3;`, a commit after a `git add` and a stash refuse.
- A script with a commit after a wait refuses run as `./wait.sh`, `sh wait.sh`, `bash -e wait.sh`, `. ./wait.sh` and after a `cd`. A script that only reads, one that makes a scratch repository, one git holds, `cat wait.sh` and a file of 200 KB pass, and the one git holds refuses once a line of it changed.
- With an untracked file in a worktree on `feat-1`, `git -C <worktree> switch side`, `cd <worktree> && git checkout side`, a rebase, a reset, a restore and a clean refuse from the main checkout, naming the folder, the branch and the file. A clean worktree, a status, a dry run, another repository and the agent's own switch in its own worktree pass.
- `git rebase --autostash main`, `git pull --rebase --autostash`, `git merge --autostash side`, `git -c rebase.autoStash=true rebase main`, `git -c merge.autostash merge side`, `git --config-env rebase.autoStash=STASH rebase main`, `bash -c "git pull --autostash"`, `git config rebase.autoStash true`, `git config --global merge.autostash yes` and `git config set rebase.autostash true` refuse, naming the fix.
- `git rebase main`, `git rebase --autostash --no-autostash main`, `git -c rebase.autoStash=false rebase main`, `git config --get rebase.autostash`, `git config get rebase.autostash`, `git config --unset rebase.autostash`, `git config --unset-all rebase.autostash true`, `git config rebase.autostash false`, `echo git rebase --autostash` and a commit message that names it pass.
- In a checkout with `rebase.autoStash` on, `git rebase main` and `git pull` refuse, while `git merge side`, `--no-autostash`, `-c rebase.autostash=false` and `git rebase --continue` pass. With `merge.autostash` on too, `git merge side` refuses and `git merge --abort` passes.
- The checkout's config is read in the input's `cwd`, and in a folder `-C` names.
- With `source` at `acme/rules`: `grep -rn lamp standards; gh issue create -R acme/rules -t x`, the same after `&&` or a new line, and `ls; gh api repos/acme/rules/issues -f title=x` refuse, and so does the creation alone in one batch after a search. The creation alone, after a `cd docs &&` or with its body from a pipe, passes. So do an issue at `acme/shop`, `gh issue list` and a comment by `gh api`, each after a search.
- `git stash list`, `git stash show -p`, `echo git stash`, `grep -rn "git stash" docs`, `git commit -m "no git stash"`, a commit message in a heredoc that names it, and `gh issue create --body "$(cat <<'EOF' ... EOF)"` naming it pass.
