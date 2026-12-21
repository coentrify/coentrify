# Lesson Check

The base script of a hook that asks how the work went before a turn that committed work ends, and its spec ([Work Ends With A Look Back](../../standards/behavior/work-ends-with-a-look-back.md)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/lesson-check.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/lesson-check.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `lesson-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one, in the session's folder, the `cwd` in the hook's input.
- The hook judges a stretch: from the last reply with a look back, or from the start of the transcript.

## What It Does

- The hook reads the folder's reflog for the commits, merges, cherry-picks and reverts of the stretch. A pull is no work of the session's.
- A commit that changes only the records or the development docs asks for no look back.
- A look back is a line of a reply, a working note before the closing one included, that opens with `Learned:`, holds a score from 0 to 100, and names what changed by a link, a path or a ticket's id. `No change:` with a reason of four words or more stands in place of the change.
- Without that line after the stretch's last commit the hook refuses once. The reason asks the four open questions, and names what code counted in the stretch: the commits, the director's messages and the tool calls that failed.
- After three look backs in a session, the middle number of failed calls in their stretches stands beside the count as the usual one.
- A turn a stop hook already refused passes, so the hook asks and never loops.
- The hook checks that the questions were answered, never whether the answer is good. The next look back on the same kind of work shows that.

## The Check

- Committed work with no look back refuses, with the questions and the counts.
- A line with a score and a path, a link or a ticket's id passes.
- A line that names no change refuses, and so does one without a score, where a digit in a path is no score.
- `No change:` passes with a reason and refuses without one.
- A turn with no commit since the start or the last look back passes, a look back in a working note included.
- Work after the last look back refuses, and its counts start there.
- After three look backs, the usual number stands beside the count.
- A commit of records and development docs alone passes.
- A turn a stop hook already refused passes.
- Without `last_assistant_message`, the hook reads the last reply in the transcript.
- A repository with no commit and a missing transcript pass.
