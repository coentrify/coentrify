# Overview

The Tooling standards: development tools.

- [A Changed Pipeline Is Tried Before It Gates](a-changed-pipeline-is-tried-before-it-gates.md) - a changed CI workflow passes a run that ships nothing before a release rests on it
- [A Hosted Run Is Spending](a-hosted-run-is-spending.md) - a paid run starts at one agreed moment, an extra one on the director's go, and stored builds are deleted after a few days
- [A Library Is Picked For A Need](a-library-is-picked-for-a-need.md) - the need comes first, and the license, the upkeep, the fit and the size are read in the library itself
- [A Shared Computer Keeps Room](a-shared-computer-keeps-room.md) - on a person's own computer a heavy run waits for free memory, large tools go one at a time, and a run ends with its caller
- [Always-On Machine](always-on-machine.md) - a machine kept for the agent that never sleeps, restarts on its own, signs in with a long-lived token, runs without prompts and holds nothing that cannot be lost
- [Browser Captures Go To Disk](browser-captures-go-to-disk.md) - base64 captures go to disk through a script, never by hand
- [Check Where A Pane Click Landed](check-where-a-pane-click-landed.md) - check where a pane click landed before calling a control broken
- [Defer Tooling Until The Cost Shows Up](defer-tooling-until-the-cost-shows-up.md) - add heavy tooling only once its absence costs something
- [Develop Against Mocks](develop-against-mocks.md) - develop against a committed, toggleable mock layer
- [Hygiene Tests Run On Their Own Runner](hygiene-tests-run-on-their-own-runner.md) - hygiene checks run as plain vitest specs on their own runner
- [Keep Dependencies Current](keep-dependencies-current.md) - current majors, updated in small steps: weekly Dependabot, a wait of a few days on a new version, a major as a change of its own, the outdated list read before a version is called
- [Lightweight Test Reporting Only](lightweight-test-reporting-only.md) - reporting shows only whether the suite is green
- [Node Versions](node-versions.md) - a Node major in Long-Term Support
- [Paid Generation Is Spending](paid-generation-is-spending.md) - a service paid per call is bought in a batch only once one piece has gone the whole way, at an amount the director named
- [Parallel Agents](parallel-agents.md) - a git worktree, an e2e port and a scratchpad per agent. Reset to main first, never stash a shared tree, commit then rebase, the model picked by the ticket, a story lands through the project's merge script, clean up only after git cherry
- [Parallel Agents: Joint Landings](parallel-agents-joint-landings.md) - branches whose long check runs play at once land as one, closed at a fixed time
- [Parallel Agents: Shared Hooks](parallel-agents-shared-hooks.md) - every worktree runs the main checkout's git hooks, and a branch that lacks a hook's script is told so
- [Parallel Agents: The Main Checkout](parallel-agents-the-main-checkout.md) - the main checkout stays on the trunk, held by git's own hooks, and an agent's script opens with its own folder
- [Playwright Parallel Runs](playwright-parallel-runs.md) - workers from the machine's free capacity, no load an agent makes, and a long run as one background command, in parts only past its limit
- [Playwright Video Recording](playwright-video-recording.md) - video options per file, and variants share one flow function
- [Read Before You Truncate](read-before-you-truncate.md) - read a file into a variable before opening it for write
- [Start Playwright On A Clean Port](start-playwright-on-a-clean-port.md) - lsof the e2e port before a run, since reuseExistingServer takes anything
- [Sweeps Run As Structural Rewrites](sweeps-run-as-structural-rewrites.md) - a sweep is an ast-grep rule on the syntax tree, its diff reviewed, then kept as a lint rule
- [The Pipeline Stands Before It Is Needed](the-pipeline-stands-before-it-is-needed.md) - a small pipeline from early on, shaped like the live one and holding nobody up, so going live adds a step
- [Tooling Craft Terms](tooling-craft-terms.md) - the established terms of the crafts the Tooling standards cover, such as codemods, dependency management, docs site
- [VitePress Wiki](vitepress-wiki.md) - the docs wiki on its own port, open at session start
- [VitePress Wiki: A Large Wiki](vitepress-wiki-a-large-wiki.md) - no page carries the whole sidebar and git is read once, so a build stays fast as the wiki grows
- [VitePress Wiki: Development](vitepress-wiki-development.md) - the open work shown from an epic to its stories to their tickets, never by type
