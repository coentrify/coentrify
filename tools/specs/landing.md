# Landing

A spec for the five scripts, the pre-commit hook and the tag gate that land work on the main branch when several agents work at once ([Parallel Agents](../../standards/tooling/parallel-agents.md)). The main branch and the repository are settings, `main` and the current folder by default, and so are the product's own folder, the names of the project's hygiene check and wiki build, the checks that read no page, such as the unit tests and the types, and the project's generation steps.

A check runs once on a tree: every step reads the record of the checks that passed, and adds to it.

## Output

- A passing check prints one line: its name, its time and its count of cases.
- A failing check prints its failures alone, each with its file, its case and its error, then its exit code.
- Every check's full output stays in a log, in a folder the run names once. Each line carries the time since the check began.
- A landing prints a line per step, and the files its landing commit changed by count, the merge's own output in a log it names.
- A check's output goes to its log as it comes, and is never held in memory whole.
- A check has a limit on its output, 16 MB by default, well past the largest log of a check that passes. Past it the check and every process under it end at once and count as red. The log keeps its first lines, and the report names the check, the limit and the lines repeated most with their counts.
- A runner inside a check has a lower limit, such as the 8 MB of the Suite Watch, since the runner can name the case and the check cannot ([Suite Watch](suite-watch.md)).
- An agent reads one line for a pass, and the failure alone for a failure, so a long pass costs no tokens and buries nothing.

## Options

- Each command reads the options of its own, before anything is read or written. An option it does not know refuses, naming the option.
- An option of another command refuses too, naming the command it belongs to, since an option dropped without a word is taken for one that holds ([A Script Refuses An Option It Does Not Know](../../standards/scripts/a-script-refuses-an-option-it-does-not-know.md)).

## Branches, Paths And Environment

- Every script names a branch by its full ref, `refs/heads/<name>`, in each git command that takes a ref, since a tag with the branch's name wins over the short name. A command that takes a branch name alone, such as `git branch -D`, gets the name.
- Every list of paths is read from git with `-z`, since git quotes a path with an accent or another special character without it.
- An embed's address is decoded before it is compared with a file, such as `%20` for a space.
- Every git command and every step runs without the caller's `GIT_*` variables, such as `GIT_DIR` and `GIT_WORK_TREE`, which would point the command at another repository. The commit's hooks alone get the ones git sets for them.
- Every merge, rebase and `git merge-tree` runs with `git -c merge.directoryRenames=false`. Git otherwise reads a folder the branch emptied, such as by archiving its last open ticket, as a folder that moved, and moves a file main gained there along with it, as a conflict. A landing changes the files of its branch alone.

## Merge

- The script lands one branch as one commit on the main branch, `git merge --squash` then a commit: main its one parent, the branch's change its change, and the message it is given its whole message, scoped to the id of what the builder built, a ticket's or a story's ([Commits](../../standards/commits/commits.md#ticket-scope)).
- The merge refuses a message whose id names no page, on the branch or on main, naming the id. The form of an id alone says nothing. For a commit by hand the Ticket Id Check holds the same ([Ticket Id Check](ticket-id-check.md)).
- Main then reads as each iteration of work that landed, a story's rework landing as one more commit.
- The commit is made from an index of its own, a copy taken once the squash and its steps are staged and named by `GIT_INDEX_FILE`. A record another agent stages while a hook runs then stays staged, and out of the landing's commit.
- Before the squash writes anything, `git merge-tree --write-tree main refs/heads/<branch>` has to exit 0. A conflict refuses there and names its paths, so the main checkout never stands half merged.
- A landing commit that a hook refuses is undone, and so is a squash that stops on a conflict all the same. The paths are the ones the squash touched, read right after it, with each path in conflict from `git ls-files -u`.
- The undo resets those paths in the index with `git reset -q HEAD -- <paths>`, restores each file the last commit holds with `git restore --source=HEAD --worktree`, and removes each file the squash added. `git restore --staged` alone fails on a path in conflict, and `git reset --merge` would wipe a record staged meanwhile.
- After the undo main is as it was, and every other change stays, an open record and one staged meanwhile included. The script refuses, naming the hook and its output, or the paths in conflict.
- The script refuses where a path the branch adds stands in the main checkout outside git, an ignored file included, naming the file, since git writes over an ignored file without a word. A video follows its own rule.
- The script refuses a branch whose worktree stands on a detached head that holds commits the branch lacks, naming the commits and the fix: the builder moves the branch onto them. `git worktree list` names no branch for such a worktree, so the script finds it by its folder or by the branch its head descends from.
- The script passes the branch's tree to the commit's hooks in its environment, so the pre-commit hook skips each check the record holds for the branch's tree, and the commit-msg hook leaves the landing's message to the landing, which checked its form ([Pre-Commit](#pre-commit)).
- A branch that does not hold the latest main lands as it is when main's new change meets nothing the branch changes, and the landing names how many files it took in.
- The two changes meet at a file both change, at a file outside the pages and the product's own folder on each side, such as the package manifest on one and a build setting on the other, or at a slow check both pick, by the picking `--pick` prints.
- Each side's change is read from the commit both share, with rename detection off, `git diff --name-only --no-renames $(git merge-base main <branch>) <side>`. A diff between the two sides reads two new files that look alike, such as a README in a folder of each, as one file renamed.
- A file no check reaches picks no check, since a rebase would rerun no check for it either.
- A branch whose change meets main's refuses, naming the file or the check where the two meet, and goes back to its builder for a rebase and a run of the main checks, which carry each pass main's change reaches nothing of ([Main Checks](#main-checks)). Where `git merge-tree --write-tree main <branch>` exits 0, the refusal adds that the rebase has no conflict, with its command, `git -c merge.directoryRenames=false rebase main` in the branch's worktree.
- After a landing without a rebase, the main checks run on the landed tree, and a slow check's pass carries from the branch's tree where main's change reaches nothing of it.
- The script refuses a branch when a ticket built on it, named by its commits' scopes, has no `## Done` with a `### Proof`, and names The Done Part and the fix: the builder writes the Done part, its proof under Proof and its picks under its Veto. The script finds each ticket's page by the id in its front matter, open or archived. A story and an epic carry no Done part, and are skipped ([The Done Part](../../standards/tickets-workflow/the-done-part.md)).
- The script runs the [Mended Bugs Check](mended-bugs-check.md) on the branch, and refuses what it refuses: a mended bug whose line the branch removes, with no word in the Done part on what became of it.
- The script refuses a branch that adds a ticket whose `story` names the branch's own story, by its id or its page's slug, and that has no `## Done`, and names Building A Ticket and the fix: the builder builds the finding in the story, or files it into the story of its own stretch. A ticket the branch adds and builds, and one it files into another story, land.
- The script refuses a branch with no worktree of its own when a line it adds to a page embeds a video, a retake under a name main holds included, and names the fix: its builder rebases it in its own worktree. A video stands in the worktree that recorded it alone, so the landing could copy none.
- A branch with no worktree of its own whose added lines embed no video lands, such as a coentrify update's from the main checkout.
- The merge refuses a branch where the last run of a check on its tip's tree failed, naming the check and its log. A pass after it on that tree takes the failure away, and a failure on an older tree of the branch holds nothing up.
- The merge refuses a branch where a check its change picks has no pass on the branch's tree and none that carries, naming the check and the command that runs it. A check that never ran is missing, and missing is never passed.
- The merge reads the tests a branch adds off the branch itself, since the main branch knows none of them. A branch refuses while a test it adds has no pass on the tree that lands and none that carries, naming the test and the run that plays it, apart from an overview test, which plays where it is recorded.
- The merge refuses a branch whose change would cost another branch its long run: main's new change, with this branch landed, would pick a slow check the other one is playing now, or has passed on its tip without having landed. The picking is the one that decides whether a pass carries.
- The refusal names the other branch, the checks it would lose and the minutes they took, or have run so far. The ways on are to land the other branch first, or to land the two as one ([Parallel Agents: Joint Landings](../../standards/tooling/parallel-agents-joint-landings.md)).
- Of two branches that would each cost the other its run, the one whose run began first lands, so the two never hold each other back.
- `--over <branch> "<reason>"` lands past the other branch, and the record keeps the reason. The flag without a reason refuses.
- A run whose process is gone holds nobody back, and neither does a branch whose ticket is set aside. A run writes its branch, its checks, its process and its start beside the record when it starts.
- `--past <check> "<reason>"` lands past one named check on the director's word, whose log entry the reason names. The landing prints the check and the reason, and the record keeps both. The flag without a reason refuses.
- After the merge the script prints one of two lines: the checks that passed on the landed tree, from the main checks' record, or that the tree is new.
- The records are the files under `docs/records/` and `docs/tickets/`. The script lands with the records open in the main checkout, and leaves them untouched.
- The script refuses while a merge is in progress, with a staged change, with a tracked change outside the records, with an open record the branch changes too, off the main branch, without exactly one branch named, and with a message whose scope is not a story's or a ticket's id.
- The script takes a lock first, and refuses while another merge holds it, so two merges never run at once.
- `--ready <branch>` prints every refusal the merge would give that no run of a check settles, such as a ticket with no Done part, all of them at once. The flag also names the run of each test the branch adds that has no pass on its tree yet. The flag takes no lock, writes nothing, and exits 1 where there is a refusal. A builder asks before its long run ([Ready Work Goes First](../../standards/tickets-workflow/ready-work-goes-first.md#a-refusal-is-read)).
- After the merge, each ignored video the main tree lacks is copied from the branch's worktree, and the landing names it.
- A video the main tree holds with other content is replaced only when the landed pages embed it, since the branch then took it again for its own ticket. Any other video stays the main tree's, named.
- A generation step writes git-ignored data from tracked inputs, such as a terrain generator that writes heights from a world file, or the engine's import of its assets. The settings name each step: its command, its folder and the tracked inputs it reads.
- After the merge, each step whose inputs the merge changed runs in the main checkout, and the landing prints a line naming it, so the main checkout never keeps data older than its code. A merge that changes no input runs no step.
- A step that exits with an error makes the landing exit with an error and print the step's output. The merge stays on main, and the step's fix is the next work.
- A step the commit's hooks need runs before the landing commit: the squash stages the change, the step runs in the main checkout, and the commit follows. Installing the packages when `package-lock.json` changes is such a step in every project, so the hooks run on the packages the branch names, a newer coentrify included.
- A copy clones where the disk allows, through the system's own copy, `cp -c` say: a runtime's file copy can write every byte on a disk that clones.
- Each script ends with its exit code as soon as it prints its last line, its event loop drained, never by `process.exit()` ([A Script Ends As Its Event Loop Drains](../../standards/scripts/a-script-ends-as-its-event-loop-drains.md)).
- Before its last line the script prints the one question of the look back: what went wrong on the way that no step caught ([Work Ends With A Look Back](../../standards/behavior/work-ends-with-a-look-back.md))?
- Above its last line the script prints what `next-work.mjs --free` says: the free builder places and the ready tickets that could take them ([Next Work](next-work.md#the-free-places)).
- The script's last line names the steps that follow, in order: the builder's session ended, then the cleanup script's command for the branch with `--ended` ([Cleanup](#cleanup)). For a branch with no worktree of its own, the cleanup deletes the branch alone, and the command goes without the flag.

## Main Checks

- The script runs the checks it is given, as the project's own scripts, the quick ones first, and prints each one's exit code. A red check starts no further one, and a line above the last names those that did not play ([Test Design: Quick Checks First](../../standards/tests/test-design-quick-checks-first.md)).
- A check that did not play has nothing in the record, so a later run plays it.
- Beside the list of the checks stands, once per check, what it reads of another check of the run, such as a built bundle. The reader plays after its maker, whatever the seconds of each. A red maker leaves the reader out, and the line above the last names it.
- A maker the record holds as passed plays again where a check still to play reads its output and the output is missing from the tree.
- On the main branch the checks run in a copy of the commit they start on, which the script keeps for the next run, so the main checkout stays free: records are written, tickets filed and branches landed meanwhile, and no check reads a file half written. In a builder's worktree the checks run in the worktree itself.
- The copy has the packages linked in, or cloned where the disk allows, and takes a copy of the ignored files the checks read, such as generated data and media. A landing that installs packages waits for a run whose packages are linked.
- One run uses the copy at a time, and a second one waits for it.
- A build the main checkout serves itself, such as its wiki, is a generation step there ([Merge](#merge)), since the checks build in the copy.
- On the main branch each check picks its cases by the change since the last commit it passed on, read from the record, or since the last commit pushed where the record holds none. The pick never counts from the commit before the head: a commit of pages on top of a landing would then pick no case, and the landing would reach the remote untested.
- A landing's unit run takes the specs its branch's change reaches, found by the runner's import graph, such as `vitest related` on the files the branch changed.
- A landing's browser run takes the specs whose cases pass through a screen the branch changed, by a list per spec of the screens it passes through.
- A change to a file every case rests on, such as the app's shell, its routes, a shared helper or the runner's config, plays the short fixed list the testing doc names, such as that the product starts ([Test Design: The Pyramid](../../standards/tests/test-design-the-pyramid.md#what-plays)). An overview test plays with no landing. A browser spec missing from the lists runs on every landing.
- A slow domain check, such as a model or asset build that stops on its own assertions, runs at a landing whose branch changes a file on its list of the files it reads. A slow check missing from the lists runs on every landing.
- A slow check runs on the landed tree in a scratch copy, never over tracked outputs, and prints a heartbeat line within each idle interval, so the idle watch never takes it for hung.
- A slow check's failure names its error line, its log and the fix, never a looser limit.
- The project's testing doc lists each slow check with its time.
- A whole-product check too slow for every landing, such as one that opens a save in the packaged app, guards the paths it rests on, such as the code that writes and reads the save.
- The builder runs such a check through the main checks on its branch's last commit, clean, so the record holds its pass on the branch's tree, and pays for the run in its own worktree.
- The merge refuses a branch whose change touches a guarded path while the check never passed on the branch's tree, naming each guarded file it touches and the command that runs the check.
- After a rebase, the check's pass carries when main's new change touches none of its guarded paths, and the check runs again when it does.
- The project's testing doc lists each whole-product check with its time and its guarded paths.
- The script refuses with no check named, while a merge is in progress, and while a merge holds the lock.
- A failed check prints its failures alone, its full output in a log whose place the script prints ([Output](#output)). The script exits with the failure.
- The script records each check that exited 0 against the tree it ran on, only where the working tree held nothing past its commit, untracked files included, at the run's start and at its end. The record stands in the repository's shared git folder, so a run in a builder's worktree is read where the branch lands.
- A run that ends early, stopped by a signal say, names the checks that never ended, and records nothing for them.
- A run that records nothing names what the tree held past its commit, and the fix: commit it, or ignore it, a linked `node_modules` as `node_modules` with no trailing slash.
- A check that fails is recorded as failed against its tree and its commit, and replaces a pass recorded there. A pass of the check on that tree replaces the failure.
- No pass is carried past a failure: where the check failed on a tree whose difference from this one picks no run of it, the check runs. The tag gate reads the record the same way.
- The script skips each check the record holds as passed on the tree it runs on, and names it. `--rerun` runs every check named, recorded or not.
- A pass of a check that reads no page carries from the branch's tree to the landed tree in the record, since the branch is no parent of the landing commit.
- On a tree whose commit changed pages alone against its first parent, the script carries the pass of each check that reads no page from the parent tree, naming it, and runs every other check, the wiki build included. Where the parent tree holds no pass, such as after a landing no run has checked, there is none to carry, and the check runs.
- The record keeps the commit and the tree each pass was played on. A carried pass names that played tree, and is never a play of its own.
- On a tree with no pass of a check recorded, such as a rebase's, the script carries the check's pass from a played tree alone, when the files that differ over the whole way from that tree to the tree it runs on pick no run of the check, naming the commit, and runs the check otherwise ([Test Design: Run What A Change Reaches](../../standards/tests/test-design-run-what-a-change-reaches.md#a-rebase)). A pass on record with no play named carries nowhere.
- The picking judges what changed inside a file first: a script whose code is the same without its comments and blank lines picks no check, a directive comment a tool reads stays code, and a settings file picks by its changed keys through the key map, a key the map lacks picking as the whole file ([Test Design: Run What A Change Reaches](../../standards/tests/test-design-picking-inside-a-file.md)).
- A table of the checks, such as the files each one reads, picks by its entries: a changed entry picks its own check alone, and a changed rule in the file picks them all ([Test Design: Picking Inside A List](../../standards/tests/test-design-picking-inside-a-list.md)).
- `--pick <base>` prints the checks the files changed since the base reach, by the same picking a landing runs, and runs none, so a builder runs that list and never every check that might touch the change.
- A check runs its own cases alone, never another check's, so a landing runs each case once.
- The project's registry test fails on a check of the main checks that the picking's lists cannot name, naming the check and the list to add it to.
- A check that builds into the tree, such as the wiki's build, takes the build lock first, in the repository's shared git folder, and waits while another build holds it. A lock whose process is gone holds nothing.
- A wiki build in a tree without the ignored media a page embeds, a fresh worktree say, first copies each file it lacks from the main tree, cloned where the disk allows. A wiki build copies and never links, since a link would write the worktree's own new take into the main tree's folder.
- The script prints the machine's load, the five-minute load average where the system keeps one and the CPU use otherwise, and the core count, for the conductor's next agent ([Agent Roles](../../standards/tickets-workflow/agent-roles.md#how-many)).
- The script's last line follows the load line: `failed: <checks>`, naming every check that failed, or `passed: all <n> checks`, counting carried passes apart where any carried, `passed: all <n> checks, <p> played and <c> carried`, so even the tail of a run shows its verdict ([Gate Commits On Exit Codes](../../standards/commits/gate-commits-on-exit-codes.md)). On the main branch the line ends with the commit it speaks for, `passed: all <n> checks at <commit>`, so whoever pushes knows how far main is checked.

## Docs Commit

- The script refuses every call it can tell wrong before its first check runs, so a wrong call costs no check's time.
- The script refuses while a landing holds the lock, before its first check and again before its commit, and names the fix: run it again once the landing is done.
- Before its first check, the script runs the commit-msg hook on its message, against a temporary index of the last commit with the listed paths staged, the way the commit stages them, through `GIT_INDEX_FILE`, so the real index stays as it was. A refusal names the hook's output and says no check ran. A repository with no commit-msg hook runs none.
- The script runs every check it is given, then stages the paths it is given and commits them with the message, only when every check exits 0.
- A listed path that is gone, such as a renamed page's old path, is staged as its deletion. A path that is not there and git does not know refuses.
- With nothing beside its paths in the tree, the script records each check that passed against the tree it commits, as the main checks do.
- The commit holds the listed paths alone, `git commit -- <paths>`, whatever else is staged, so another agent's staged files stay as they were ([Verify Staging Before Committing](../../standards/commits/verify-staging-before-committing.md)).
- `--check` takes every word after it up to the next flag or `--`, the way the usage line reads, `--check <check>...`, and a second `--check` adds its own.
- The script refuses an argument it does not read, such as a stray word before `--`, naming it and the fix, so no check is dropped without a word.
- A docs commit runs no hygiene check of its own. The pre-commit hook runs the hygiene specs its staged files reach, so a commit of one page runs only the specs that read it ([Pre-Commit](#pre-commit)).
- The script refuses a check list that names the hygiene check, naming Parallel Agents: the whole suite runs at the next landing's main checks.
- The pre-commit hook's Anchor Check and Wiki Page Check hold every link and every page the commit stages, so the wiki keeps working.
- A docs commit whose paths are all pages refuses the wiki build, naming Parallel Agents: the next landing's main checks run it.
- A failing check's failures are printed before the line naming the check, and nothing is committed, as in the main checks, so the cause of the failure stays in sight ([Output](#output)).
- A commit a hook refuses ends in a refusal that names the hook and its output, never a stack trace, and the listed paths the run staged are unstaged again, so the tree is as it was before the run.
- The script runs with no check named, and refuses without a path, off the main branch, while a merge is in progress, and with a message out of the form [Commits](../../standards/commits/commits.md) gives. A check that builds takes the build lock, as in the main checks.

## Cleanup

- The script takes a landed branch and runs the cleanup [Parallel Agents](../../standards/tooling/parallel-agents.md#cleanup) asks for, in one command, once the conductor has ended the builder's session.
- A branch checked out in a worktree is cleaned up only with `--ended` in the command, which says that the agent in that worktree has ended. Without the flag the script removes nothing, exits with an error and names both ways on: end the agent and run the command with `--ended`, or wait until the agent stands on its next branch, where the cleanup deletes the landed branch and leaves the worktree alone.
- A clean worktree whose branch has landed looks the same while its agent is moving on to the next branch, so its state never tells the script that nobody works there. Removed under an agent at work, a worktree inside the main checkout takes its `.git` along, and the agent's next git command reaches the main checkout.
- A script that sweeps up several leftover worktrees removes only the ones its command names as ended, `--ended <branch>...`, and lists every other clean, landed one with that way on. How long a worktree stood still says nothing, since an agent can wait for hours on its next word.
- A branch has landed when merging it into main changes nothing: `git merge-tree --write-tree main refs/heads/<branch>` prints main's own tree. `git cherry` and `git merge-base --is-ancestor` list a squashed branch's commits as missing, so the cleanup never reads them.
- The script removes the branch's worktree where `git worktree list` still names it, only when the worktree is clean and its branch has landed, and never with `--force`.
- The script deletes the branch only when it has landed.
- A worktree an agent's harness locked with `git worktree lock` is unlocked with `git worktree unlock` once every condition holds: the worktree is clean and its branch has landed. The script then removes it without `--force`, and its line names the unlock.
- A cleanup with a doubt unlocks nothing, so the lock stays with what it kept.
- On any doubt, a change in the worktree or a commit main lacks, the script removes nothing, names what it kept and why, and exits with an error, for the conductor to report to the director.
- The cleanup keeps a worktree that holds another worktree in a folder of its own, ignored or not, and names both, since `git worktree remove` deletes the inner one with it. The paths of `git worktree list` show it.
- The cleanup keeps a worktree on a detached head that holds a commit main lacks, by the same reading as the branch.
- An ignored video in the worktree that a page of the branch embeds and the main tree lacks is a doubt, so the only copy never goes with the worktree.
- A remote copy of the branch, a stray push, is read at the commit `git ls-remote <remote> refs/heads/<branch>` returns, fetched first where the repository lacks it. The remote-tracking ref can be older than the remote.
- The copy is read by `git merge-tree --write-tree main <commit>` with the branch, and deleted on its remote at that commit alone, `git push <remote> --force-with-lease=refs/heads/<branch>:<commit> :refs/heads/<branch>`, so a commit pushed meanwhile is kept.
- A copy gone from the remote already drops its remote-tracking ref alone, and a failed deletion keeps the copy and exits with an error.

## Pre-Commit

- The pre-commit hook runs its checks through the landing script, which skips each check the record holds as passed on the staged tree, read with `git write-tree`, and names it.
- Each check runs on the staged files, the way lint-staged runs a check. A suite of the repository's own checks, such as the hygiene suite, runs the specs that read a staged file, by a list per spec of the files it reads, and every spec on a change to a file all of them rest on.
- A spec the lists lack runs on every commit, and a hygiene check fails it, naming the list to add it to.
- A staged variant of a check, such as `lint --staged`, is read as its check.
- The hook records its passes against the staged tree when the working tree holds nothing past the index.
- A landing commit of a branch whose main checks passed on its tree runs none of those checks again, reading the branch's tree from the landing's environment. Each commit of the branch passed the checks that read a commit's added lines, so the squash's sum of them passes too.

## Push

- A push runs no check and is answered at once, from the record alone. The main checks gate every landing, and the tag gate the build.
- A pre-push hook refuses a push of main while the commit it sends holds code that has not passed the main checks. A line on the screen that says so holds nobody back.
- The commit has passed where the record holds a pass of each main check on its tree, or one the checks would carry to it ([Main Checks](#main-checks)). A commit of pages alone on top of a checked one goes through, and so does a push whose commits all hold pages alone.
- The refusal of main names each failed check with its log, or the command that runs the checks where a pass is missing, and the last commit that has passed, which goes out by itself: `git push <remote> <commit>:main`.
- Where the main checks run on the remote after a push, such as in its CI, nothing is recorded before it, so the hook refuses nothing of main.
- Where builders work in worktrees of one repository, a pre-push hook refuses a push of any branch but main and the branches `promoted` in `coentrify.json` names ([Parallel Agents](../../standards/tooling/parallel-agents.md#landing)).
- The hook reads git's lines on its input, `<local ref> <local oid> <remote ref> <remote oid>`, and refuses a line that sends a commit to `refs/heads/<name>` outside that list.
- A tag passes, since the tag gate read its checks, and so does a deletion, whose local oid is all zeros, so the cleanup can remove a stray copy.
- The refusal of another branch names Parallel Agents and the fix: keep the branch local, and the conductor lands it.
- A project whose builders push from repositories of their own refuses no branch by its name.

## Tag Gate

- A script reads that the main branch's last commit has passed its main checks, by the record, and refuses with what is missing. The gate plays no suite again ([Test Design: The Pyramid](../../standards/tests/test-design-the-pyramid.md#what-plays)).
- The gate makes the build once, in a working tree of that commit alone, so no agent's unfinished work reaches it, and plays on it the one or two checks the testing doc names for the build, such as a save that survives a restart. The version is tagged only once they pass.
- A project whose CI makes the build plays those checks there, on the build that is released.
- A run closes on the same last line as the main checks, `failed: <checks>` or `passed: all <n> checks`, and a failing run tags nothing.

## The Check

- A branch of two commits that holds the latest main lands as one commit with main as its one parent, the landing's message as its whole message, `feat(STORY-1): description`, and the branch's tree. A merge commit fails the case, since it brings three commits.
- A merge called with an option of the docs commit refuses, naming the option and the docs commit, and main is as it was. So does one with an option no command knows.
- A merge with `feat(FEAT-999): description` refuses where no page holds FEAT-999, and main is as it was.
- A check that prints one line in an endless loop ends at its limit as red, its first lines in the log, and the report names the check and the line with its count.
- A ticket's branch lands under the ticket's id, and a story's rework lands as a second commit under the story's id.
- A merge of a branch that main moved past by a page the branch leaves alone lands, and names one file taken in.
- A merge of a branch and a main that change files two different slow checks reach lands without a rebase, and the main checks carry the branch's pass of its slow check.
- A merge where both changes reach the same slow check refuses, naming the check, and main is as it was.
- A merge where both change one page, or where each changes a file outside the pages and the product's own folder, refuses, naming the file, and main is as it was.
- A branch that moves the last file of a folder into an archive lands while main gained another file in that folder, and the other file stays where it is. A rebase of the branch by the command the script prints leaves it there too.
- A merge that meets a conflict refuses before anything is written, naming the path. With that first reading switched off, the squash stops on the conflict, and the undo leaves the main checkout as it was, an open record and a staged one beside it included.
- Two branches that each add a README of much the same text in a folder of their own both land, the second without a rebase.
- A merge of a branch whose browser check failed on its tip's tree refuses, naming the check and its log, and lands once a later run of the check passed there. A failure on an older tree of the branch refuses nothing.
- A merge of a branch refuses where a check its change picks never ran on its tree, with an empty record and with a run stopped halfway, naming the check and its command.
- A branch that adds a test refuses with no pass of that test on its tree, naming the test and the run, also where every check the main branch knows has passed. The branch lands once the test passed there, and refuses again after a rebase whose change reaches the test. `--ready` names the test and the run before the merge does.
- The same branch lands with `--past` naming the check and a reason, the landing printing both, and refuses with `--past` and no reason.
- A slow check writes a file and a quick one reads it: the quick one plays after the slow one. With the slow one planted to fail, the quick one is left out and named. With the slow one passed on the tree before and its file gone, both play.
- A pass carries over a change to the entry of another check in the table of the checks. A change to the check's own entry and a changed rule in the file each play it again.
- While branch A plays its long run, a merge of branch B, which changes a file that run reaches, refuses with A's name, its checks and their minutes. A merge of branch C, which changes a page, lands. Once A's run is stopped, B lands.
- With the runs of A and B both passed and each reaching the other's change, the one whose run began first lands, and the other refuses until then.
- B lands with `--over A` and a reason, which the record keeps, and refuses with `--over A` alone.
- A merge with one builder at work, `builders` at 3 and two ready tickets prints two free places and both tickets, and with three builders at work prints no such line.
- A merge of a branch whose ticket has a Done part with a Proof lands, a debt ticket archived in its landing commit included. The Done part holds no lesson, and the merge prints the one question.
- A merge of a branch whose ticket has no Done part, or a Done part with no Proof, refuses, naming The Done Part and the fix, and main is as it was. A commit scoped to a story's id asks for no Done part.
- `--ready` on a branch whose ticket has no Done part and whose line embeds a video with no worktree names both refusals and exits 1, with no check run and nothing written, a check that never ran left unnamed. The flag exits 0 once both are mended.
- A merge of a branch that removes the case of a mended bug refuses, naming the bug and the three answers, and lands once the Done part says that the bug is held, gone or back.
- A merge of a story's branch that adds a ticket with the story's id, or its page's slug, as its `story` and no Done part refuses, naming Building A Ticket and the fix, and main is as it was.
- The same branch lands once the ticket holds its Done part, and a branch that adds an unbuilt ticket into another story lands.
- A merge of a branch with no worktree, whose added line embeds `/media/door-opens.mp4`, refuses and names the builder's rebase as the fix, whether main lacks the video or holds an older take of it.
- A merge of a branch with no worktree, whose added lines embed no video, lands, and its last line names no worktree.
- A merge on a dirty tree, off main, while the lock is held, or with a message without an id refuses and changes nothing.
- A merge with a log entry open lands, the entry still open and in no commit.
- A merge with a staged record, or with an open record its branch changes too, refuses and changes nothing.
- A merge of a branch whose package scripts exist only in a newer package installs the packages before its commit, and lands. A landing commit a hook refuses leaves main, the index and an open record as they were, with the hook's output in the refusal.
- A record a hook stages in the main checkout during the landing commit is in no commit and still staged, once with the commit passing and once with a hook refusing it.
- A merge of a branch that adds `data/heights.bin`, which stands ignored in the main checkout, refuses, names the file and leaves it as it was.
- With `GIT_DIR` and `GIT_WORK_TREE` naming another repository, a landing, a cleanup and the main checks do what they do without them, and the other repository is as it was.
- A merge that changes a listed input runs its step in the main checkout, and a line names it. A merge that changes no listed input runs no step. A step that exits with an error makes the landing exit with an error and print the step's output.
- A landing whose branch changes a file a slow check reads runs that check in a scratch copy, prints its heartbeat, and leaves the tracked tree as it was. A landing that changes none of its files runs none.
- A slow check that fails names its error line, its log and the fix, and the landing refuses.
- A merge of a branch that changes a path a whole-product check guards, with no recorded pass of that check on its tree, refuses, names the file and the check's command, and main is as it was.
- The same branch lands once the check passed on its tree.
- A branch that touches no guarded path lands with no run of the check.
- A merge of a branch with a worktree ends with a line naming the session to end and the cleanup command for the branch.
- A cleanup of a landed branch checked out in a clean worktree, without `--ended`, removes nothing, names both ways on and exits with an error. Once that worktree stands on another branch, the same command deletes the landed branch, and the worktree is as it was. Each cleanup case with a worktree after this one runs with `--ended`.
- Of two clean, landed worktrees that stood still for two hours, a sweep that names one as ended removes that one, and keeps and lists the other.
- A cleanup of a squashed branch with a clean worktree removes the worktree and deletes the branch, and so does a cleanup of a rebased copy of a landed branch. A cleanup keeps a branch with a change main lacks. A cleanup whose worktree holds a change, or whose branch holds a change main lacks, removes nothing, names what it kept and exits with an error.
- With a tag `lamp` on main and an unlanded branch `lamp`, the cleanup removes nothing, and a landing of the branch lands the branch's change.
- A cleanup of a landed branch whose remote copy got a commit after the last fetch keeps the copy, names it and exits with an error.
- A cleanup of a landed branch whose worktree holds another worktree in an ignored folder removes nothing, and names both.
- A cleanup whose worktree is on a detached head past the branch removes nothing, and a landing of that branch refuses, naming the commits.
- A cleanup whose worktree holds the only copy of an embedded `café.mp4` removes nothing.
- A cleanup of a landed branch whose clean worktree is locked unlocks it, removes it and deletes the branch, naming the unlock. A cleanup whose locked worktree holds a change removes nothing and leaves the lock in place.
- Main checks with no check named refuses. With a passing and a failing check, both quick, the script prints both codes and exits with the failure.
- With a quick check that fails and a long one that would pass, the long one never starts, the run names it as not played, and the merge refuses the branch for both.
- A passing check prints one line, with its name, its time and its count of cases. A failing check's lines hold its failure and no passing case, and the run names the log of its full output.
- A landing's output holds a line per step and the count of files its merge changed, never a line per file.
- Main checks print a line holding the machine's load and the core count, then the last line. With one failing check, the last line is `failed: <that check>` and the run exits with its code. With every check passing, it is `passed: all <n> checks` and the run exits 0. On the main branch the line ends with `at <commit>`.
- Main checks that pass on a clean tree in a worktree, and a merge of that branch on main, print the checks as passed on the landed tree.
- Main checks in a worktree with a change or an untracked file record nothing, name the file and the fix, and a merge after them prints the tree as new.
- Main checks in a worktree with a linked `node_modules`, ignored as `node_modules`, record their passes.
- Main checks run twice on a clean tree run each check once, and the second run names each check it skips. With `--rerun`, the second run runs every check.
- Main checks after a commit of pages alone skip a check that reads no page and passed on the parent tree, naming it, and run every page check. After any other commit, they run it.
- With a landing no run has checked on main and a commit of pages alone on top of it, the main checks run the cases the landing reaches, pushed or not, and a fault planted in the landing turns them red.
- While a check of a minute runs on the main branch, a page is left half written in the main checkout, a record is committed and a branch lands. The run reads none of it, and its last line names the commit it started on.
- Main checks where a check passed on one tree, then failed on a tree that differs by a file the check does not read, run the check again on a third such tree, and a tag gate there tags nothing while the check fails.
- A docs commit while a landing holds the lock refuses, naming the fix, and commits nothing.
- A docs commit followed by the main checks on its tree runs each check once.
- A landing commit runs none of the pre-commit checks its branch's main checks passed on its tree, and the landed tree carries the branch's pass of a check that reads no page.
- A docs commit with a failing check prints the check's output, then the line naming it, and commits nothing.
- A docs commit whose commit a hook refuses names the hook and its output, prints no stack trace, and leaves its listed paths unstaged.
- `docs-commit -m 'docs: x' --check types build:wiki -- p` and `docs-commit -m 'docs: x' --check types --check build:wiki -- p` each run both checks, where `p` is not a page.
- `docs-commit -m 'docs: x' stray --check types build:wiki -- p` refuses before any check runs, naming `stray`.
- `docs-commit -m 'docs: x' --check hygiene -- p` refuses before any check runs, naming Parallel Agents.
- A docs commit of pages alone that names the wiki build refuses before any check runs, naming Parallel Agents, and one with no check named commits.
- A docs commit of one page runs, in its pre-commit hook, only the hygiene specs that read the page, and a failing one commits nothing.
- A docs commit of a path git never knew, and one with a message out of the commit form, each refuse with no check run.
- A docs commit whose commit-msg hook refuses the message for its listed paths, such as a scope the archived ticket's id should hold, refuses with no check run and nothing staged, and one the hook passes commits.
- A docs commit given a renamed page's old and new path commits the rename.
- A docs commit with another agent's files staged commits its own paths alone, and leaves the others staged.
- A push of a checked main, or of a tag, runs no check and passes at once, with uncommitted work in the tree.
- A push of main with a red check refuses and names it, and one with a pass missing refuses and names the command. With each pass in the record it goes through, and so does a commit of pages alone on top.
- With a landing no run has checked on top of a checked commit, a push of main refuses and names the checked commit, and a push of that commit to main goes through.
- With builders in worktrees of one repository, a push of `builder-1/feat-1-a-thing` to a scratch bare remote refuses, naming Parallel Agents, and the remote stays without it. A push of a checked main, of a branch `promoted` names, of a tag and a `--delete` pass.
- A cleanup of a landed branch with a remote copy deletes the copy on the remote with the branch, and one whose copy is gone from the remote drops its remote-tracking ref alone.
- A commit of a log entry runs only the hygiene specs that read the records, and a hygiene check fails a spec the lists lack.
- A landing that changes one screen runs the browser specs that pass through it, and one that changes a shared helper runs the fixed list of the testing doc. Neither runs an overview test.
- A tag gate tags nothing on a commit whose main checks have not passed, naming what is missing, and makes no build there.
- A tag gate whose check of the build fails tags nothing, and one whose checks pass tags the commit. Neither plays a suite the main checks played.
- Given a branch whose page embeds `/media/door-opens.mp4`, recorded in its worktree, the landing copies it and names it, and the main tree's wiki build passes. A take of another video the branch never embedded leaves the main tree's own in place.
- Given a page that embeds `/media/caf%C3%A9%20door.mp4`, recorded in the branch's worktree as `café door.mp4`, the landing copies the file and names it.
- Given a page that embeds a video from an ignored folder, a wiki build in a fresh worktree copies the file and passes, and the main tree's folder is as it was.
- Main checks after a rebase onto a main whose new change reaches none of a check's files carry that check's pass from the commit before the rebase, naming it, and run a check the change reaches.
- A carried pass is refused as the start of another carry, a pass on record with no play named carries nowhere, two changes that each pick nothing yet pick the check together play it, and the closing line counts played and carried passes apart.
- `--pick <base>` after a change to one screen lists the browser specs that pass through it, and after a change to a shared helper lists the fixed list, and runs none.
- A registry test with a check of the main checks on none of the picking's lists fails, naming the check and the list.
- On the project's own settings and a real script, a change of comments and blank lines alone picks no check, a changed directive comment picks as code, a change of the name's key picks no check, a key a check reads picks that check, and a key the map lacks picks as the whole file. With the name's key left out of the map, the name's case fails.
- A main checks run after a change the picking finds inert carries every pass from the tree before it.
- A branch whose rebase took in a main change that touches none of a whole-product check's guarded paths lands on the carried pass, and one whose rebase took in a change to a guarded path refuses until the check runs.
- Two runs that build on one tree, started together, both pass: the second waits for the first's build. A lock left by a killed run never stops the next.
