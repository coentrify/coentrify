# Parallel Agents

Each agent works in a git worktree and on ports of its own, and every landing goes through the project's scripts.

## Why

Agents that work at the same time should not conflict.

## Worktrees

- Agents run in parallel on separate features, whose code does not overlap apart from the core, so no two builders change one function.
- Where two builders still touch one file, the first lands, and the later one rebases and fixes what conflicts or fails before its own landing.
- Each agent works in a git worktree of its own, with the main tree's node modules linked, its own e2e port by argument, its own scratchpad folder for logs and captures, and a second port of its own for any second run.
- An agent runs no script from outside its own scratchpad folder, apart from the ones the project keeps, since another agent can write over it at any moment.
- Every worktree runs the git hooks of the main checkout ([Parallel Agents: Shared Hooks](parallel-agents-shared-hooks.md)).
- The main checkout stays on the trunk, and an agent's script opens with its own folder ([Parallel Agents: The Main Checkout](parallel-agents-the-main-checkout.md)).
- The main tree's node modules are linked only where the worktree holds no `node_modules` of its own, never inside an existing folder, so a brief tests first: `[ -e node_modules ] || ln -s <main>/node_modules node_modules`.
- The linked node modules are ignored as `node_modules`, with no trailing slash, since `node_modules/` matches a folder alone and leaves the link untracked, a dirty tree the main checks record nothing on.
- A fresh worktree lacks what git ignores, and the tool that needs it brings it in: an Electron shell's node modules ([Electron Shell Shape](../electron/electron-shell-shape.md)), the wiki's videos ([Landing](../../tools/specs/landing.md)) and an engine's import ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- A merge brings the main checkout's git-ignored generated data up to date: each generation step whose tracked inputs the merge changed runs there, the engine's import included ([Landing](../../tools/specs/landing.md)).
- A run in any worktree generates ignored data again where an input its record traced changed, so a worktree that lives through several landings never checks data from an older tree ([Quiet Runner](../../tools/specs/quiet-runner.md)).
- Every brief starts with `git reset --hard main` on the new branch, before any code is read: the worktree branches from origin's main, which lags the local one.
- An agent never runs `git stash`, and never resets or checks out files, on a tree another agent edits, since each takes every uncommitted edit in the tree, not only the agent's own.
- A branch is never switched, rebased or reset in a folder another agent works in, since git carries uncommitted files over without a word, and the agent's next commit lands on the wrong branch. Whoever needs the branch makes a folder of its own with `git worktree add`.
- A rebase, a pull or a merge never runs with autostash on a tree another agent edits, since autostash is the same stash. The change is committed first, or set aside in a scratch worktree, and the rebase runs on a clean tree.
- The shared repository has `git config merge.directoryRenames false`, which every worktree reads, so a rebase by hand never moves a file main gained in a folder the branch emptied ([Landing](../../tools/specs/landing.md#branches-paths-and-environment)).
- A state to compare against comes from its commit without touching the tree: `git show <rev>:<path>` for a file, and `git worktree add <scratch folder> <rev>` for a whole state, removed after.
- The Commit Gate, a base script in the tools, refuses a `git stash`, an autostash, and a switch, a rebase or a reset in another agent's worktree while it holds uncommitted work ([Commit Gate](../../tools/specs/commit-gate.md)).
- A builder whose conductor commits never touches the index: no `git add` of any kind, `git add -N` included, which marks every untracked file in the shared tree, other agents' included.
- A check a builder runs before handing over reads the working tree, its untracked files that git does not ignore included, such as the Writing Check with `--worktree` and the builder's paths, and the Names Check with `--worktree` ([Writing Check](../../tools/specs/writing-check.md#where-it-runs), [Names Check](../../tools/specs/names-check.md#where-it-runs)).
- A pass in a working-tree mode names the count of pages it read, so a pass never reads as covering files the check never saw.
- Agents commit per item and rebase onto main right after each item's commit, a ticket's landing commit in the tickets workflow and never a checkpoint before it, so main's latest is under the next item. A rebase refuses a dirty tree, so the commit comes first.
- A brief goes to the stronger or the simpler model by what its ticket is: the first of a kind to the strongest, and what follows an accepted example to the simpler one ([The Model Fits The Ticket](../tickets-workflow/the-model-fits-the-ticket.md)).
- A brief that fails its check on two runs of the simpler model goes to the stronger one, and the report says so.

## Watching Agents

- An agent whose log stands still while none of its runs plays or waits is asked what it waits for, since the notice that a run ended can fail to reach it. The Agent Watch, a base script in the tools, names such an agent ([Agent Watch](../../tools/specs/agent-watch.md)).
- An agent with no commit for about half an hour gets a look: its uncommitted files, its suite logs, its servers. A builder polishing a detail or rerunning suites then is stopped and told to close from what it has. A long run of several suites with finished items sitting uncommitted is stopped and split into one commit per item with the touched suite only.
- Whatever watches for agent commits lists every agent branch by pattern and never marks waiting commits as seen when it restarts. After any restart, list what waits, each branch whose `git merge-tree --write-tree main <branch>` differs from main's tree, and land it.

## Landing

- A story lands on main whole, once its tickets are done, or in parts ([Landing Parts Of A Story](../git/landing-parts-of-a-story.md)), and again after rework: the simplified release workflow, on the Trunk flavor of [Branching](../git/branching.md#trunk). A live product runs the [Advanced Release Workflow](../tickets-workflow/advanced-release-workflow.md). A branch goes through the project's merge script, in a command of its own, never beside anything else. The script squashes the branch into one commit on main, scoped to the id of what the builder built, a ticket's or a story's, so main reads as each iteration of work that landed ([Commits](../commits/commits.md#ticket-scope)).
- A check runs once on a tree: the main checks, a docs commit and the pre-commit hook each read the record of the checks that passed, and skip them ([Landing](../../tools/specs/landing.md)).
- The main checks go through the project's main checks script with the checks named as npm scripts, such as the hygiene, types, unit and wiki checks and the development build. A docs landing names hygiene and the wiki at least.
- A docs commit outside a landing goes through the project's docs commit script, which commits only when every check exits 0. The commit's pre-commit hook runs the hygiene specs its staged files reach, so a commit of one page takes seconds ([Landing](../../tools/specs/landing.md#docs-commit)).
- A docs commit names neither the whole hygiene suite nor, for pages alone, the wiki build. The next landing's main checks run both, since the pre-commit hook holds every link and page it stages.
- Where builders work in worktrees of one repository, a builder's branch stays local and is never pushed, since the conductor lands it from the shared repository. Only main and the branches `promoted` in `coentrify.json` names are pushed, and a pre-push hook refuses any other branch ([Landing](../../tools/specs/landing.md#push)).
- An agent builds only in its own worktree. A build on the main tree runs one at a time through a build lock, so the wiki served from it is never overwritten halfway ([Landing](../../tools/specs/landing.md)).
- Before a landing, the conductor reads the exit status of every check it ran, the product's own checks included, and the closing line of the main checks, never a piped or counted output ([Gate Commits On Exit Codes](../commits/gate-commits-on-exit-codes.md)).
- After any undone landing, `git merge-tree --write-tree main refs/heads/<branch>` is read before a landing is reported.
- Before its story merges, the builder rebases the branch onto main and runs the main checks green on its last commit, with nothing beside it, the development build's warnings read. A check whose pass the record holds on the branch's tree before the rebase carries it when main's new change reaches nothing of that check ([Test Design: Run What A Change Reaches](../tests/test-design-run-what-a-change-reaches.md#a-rebase)). The merge script lands a branch main has moved past as it is when main's new change meets nothing the branch changes, no file and no slow check both pick, and names the checks that passed on the tree it lands.
- A branch whose change meets main's new change goes back to its builder, which rebases it in its own worktree. The conductor never lands a copy, since the ignored videos stand in the builder's worktree alone.
- A landing that changes the app's shell, its routes, how screens load or what boots first gets the whole browser suite in its builder's worktree before it merges.
- Two branches whose long check runs play at once land as one ([Parallel Agents: Joint Landings](parallel-agents-joint-landings.md)).
- A docs commit that adds spec cases lands together with the commit tagging their tests.

## Cleanup

- Once a story's landing is reported, the conductor ends the builder's session in the landing's turn, confirms its worktree is gone, then deletes its branch ([The Conductor](../tickets-workflow/the-conductor.md#landing)). Another agent's worktree goes after its final report, never at a landing.
- Once the session ends, the worktree's removal and the branch's deletion run in one command through the landing's cleanup script, which removes the worktree and deletes the branch under the conditions below, and refuses on any doubt, naming what it kept and why ([Landing](../../tools/specs/landing.md#cleanup)).
- The command says `--ended`, and only once the agent in the worktree has ended. A clean, landed worktree looks the same while its agent is moving on to its next branch, and removed under it, the agent's next git command can reach the main checkout.
- An agent's scratch folder goes once the agent has ended and what its report shows, such as captures, stands in the ticket. A folder nobody removes adds up to a full disk ([Test Design: A Run Leaves Nothing Behind](../tests/test-design-a-run-leaves-nothing-behind.md)).
- Ending a session can leave its worktree on disk, so the cleanup reads `git worktree list` afterward.
- A branch has landed when merging it into main changes nothing: `git merge-tree --write-tree main refs/heads/<branch>` prints main's own tree. A tag with the branch's name wins over the short name. `git cherry` and `git merge-base --is-ancestor` list a squashed branch's commits as missing.
- A builder's worktree still listed goes with `git worktree remove` once it is clean and its branch has landed, never with `--force`.
- Whether the branch has landed is read before a removal, since git removes a detached worktree whose change main lacks without a word.
- A worktree that holds a change, or a change main lacks, is reported to the director and never removed.
- A lock an agent's harness set on its worktree is no doubt on its own: the cleanup unlocks a clean, landed worktree before removing it, and leaves the lock on any other.
- A branch is deleted only once it has landed, never by a wider pattern than the branches checked.
- A remote copy of the branch, a stray push, is read at the commit the remote holds now, and deleted with the branch at that commit alone ([Landing](../../tools/specs/landing.md#cleanup)).

## Related

- [The Builder](../tickets-workflow/the-builder.md)
- [Agent Roles](../tickets-workflow/agent-roles.md)
- [The Conductor](../tickets-workflow/the-conductor.md)
- [Playwright Parallel Runs](playwright-parallel-runs.md)
- [Own Ports, Own Processes](../behavior/own-ports-own-processes.md)
- [Start Playwright On A Clean Port](start-playwright-on-a-clean-port.md)
