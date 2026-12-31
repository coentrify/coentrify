# Update Watch

The base script of a hook that starts the update once a newer coentrify is out, in a session that runs on, and its spec ([The Session Check](../../onboarding.md#the-session-check)). The session check asks npm only at a session's start and after a compaction, so a long session can stay on an old version for days.

## Parts

- The Base Script - where a project wires it
- Where It Runs - at the end of a turn, in the conductor's session
- What It Does - the lookup, the refusal and the raise
- The Check - the cases

## The Base Script

- `tools/scripts/update-watch.mjs` in the installed package is the hook for Claude Code. The onboarding wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/update-watch.mjs`. A refusal exits 2 with its reason.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `update-watch` as `customized` under `checks` in `coentrify.json`.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one.
- In the conductor's session alone: one in the main checkout, or one that has started a builder, in any folder. The records the harness keeps beside the input's `transcript_path` say which agents a session started, each with its name and its description, and the first role either names tells a builder.
- Any other worktree, and a turn inside an agent, which the input's `agent_id` names, pass silently and ask npm nothing.
- On `update: automatic` alone. On `review`, offline and on a turn a stop hook refused already, the hook passes silently.

## What It Does

- The hook asks npm for the latest coentrify at most once an hour, past npm's cache, `npm view coentrify version --prefer-online`, since the cache can hold an older version.
- The answer and its time stand in the git common dir, shared by every worktree. A failed lookup is kept too, so an offline machine asks once an hour.
- Where npm or the installed coentrify is newer than the project, the hook refuses the end of a turn once per version, and tells the conductor to start `coentrify update`, handed to an agent of its own while builders work.
- The raise names its version and goes past the cache, `npm install --save-dev coentrify@<version> --prefer-online`. Where the installed coentrify is the version to reach, the refusal names no raise.
- The hook names a version once, in the session check's own record, `coentrify-announced` in the git common dir, so the two never name one version twice.

## The Check

- The lookup passes `--prefer-online`, and two turns within the hour ask npm once.
- A lookup older than an hour asks npm again.
- A newer version on npm refuses once, naming the raise to it past the cache, and the next turn passes.
- A version the session check named already passes.
- An installed coentrify newer than the project refuses with no raise.
- Review, offline and a turn a stop hook refused pass silently.
- A worktree passes silently, and asks npm nothing, also where its session started a tester for a builder.
- A worktree whose session started a builder is refused once for a newer version. A turn inside that builder passes.
