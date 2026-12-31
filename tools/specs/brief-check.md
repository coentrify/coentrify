# Brief Check

The base script of a hook that refuses the start of an agent in a worktree whose brief gives it no scratch folder of its own, or leaves the worktree to the agent, and its spec ([Agent Roles](../../standards/tickets-workflow/agent-roles.md#every-brief-says)).

## The Base Script

- `tools/scripts/brief-check.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `PreToolUse` hook on the matcher `Agent|Task` that runs `node node_modules/coentrify/src/tools/scripts/brief-check.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `brief-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Which Agents

- An agent works in a worktree where the harness gives it one, where its brief names a worktree of the repository by its path or makes one with `git worktree add`, and where it is a numbered builder.
- The name of an agent is the role and the number in its name or its description, or on the first line of its brief, such as `builder-2`.
- A fork, which has the whole session of its conductor, an agent on a machine of its own and an agent in no worktree pass.
- A session of its own passes, since the harness gives it a scratch folder of its own.

## The Scratch Folder

- The harness gives every agent of a session the same scratch folder, so two agents with a script of one name write over each other's.
- The brief holds a line that says scratch, with a path whose last folder holds the agent's name. For an agent with no numbered name, any folder below the shared one counts.
- The refusal gives the line to add, which also says that the agent runs no script from outside its folder.

## The Worktree

- A builder the harness gives no worktree reads in its brief which one is its own, by its path or by the command that makes it.
- The refusal gives the line to add, with the path and the branch.

## The Check

- A brief for `builder-2` in a worktree with no scratch folder refuses, naming the builder and the line to add. The same brief with a scratch folder that ends in `builder-2` passes, with a slash after it or a word behind the name.
- The shared folder alone, a folder that ends in `builder-21` and a line that names only the worktree refuse.
- An agent with no numbered name passes with any folder below the shared one, and refuses with the shared one.
- A brief for `builder-2` that says "in a free worktree" refuses, and one with the worktree's path or `git worktree add` passes.
- A tester whose brief names a worktree git lists refuses without its scratch folder.
- A scout in no worktree, a page about worktrees in its brief, a fork and a message to an agent pass.
