# Lesson Check

The base script of a hook that asks how the work went before a turn that committed work ends, and its spec ([Work Ends With A Look Back](../../standards/behavior/work-ends-with-a-look-back.md)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/lesson-check.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/lesson-check.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `lesson-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one, in the session's folder, the `cwd` in the hook's input.
- The hook judges a stretch: from the last lesson the Lesson script wrote or judged, or from the start of the transcript.

## What It Does

- The hook reads the folder's reflog for the commits, merges, cherry-picks and reverts of the stretch. A pull is no work of the session's.
- A commit that changes only the records or the development docs asks for no look back.
- Commits that change pages of the docs alone, such as the director's answers written down one by one, ask only where more calls failed in the stretch than the usual number. A commit that changes any other file asks at once.
- The director's acceptance and a correction ask for a look back too, which no script can hear, so the agent holds that part by the standard.
- A look back is a call of the [Lesson](lesson.md) script that wrote or judged a lesson, read from the call and its result in the transcript. A call through a package script, such as `npm run lesson`, counts by the line the script prints. A line in a reply counts for nothing, since an app may store a working note in a shape no hook can read.
- Without a look back after the stretch's last commit the hook refuses once. The reason asks the open questions, gives the script's command with every part of a lesson, and names what code counted in the stretch: the commits, the director's messages and the tool calls that failed.
- In a session that committed work, a lesson on `records/lessons.md` in the docs that waits more than a day to be judged refuses once a turn, with its kind and the command for the verdict.
- After three look backs in a session, the middle number of failed calls in the latest stretches, nine at most, stands beside the count as the usual one.
- The transcript is read from its end, and only as far back as those stretches, so its length never stops the hook.
- A hook that breaks down lets the turn end, and tells the user in one line.
- A turn a stop hook already refused passes, so the hook asks and never loops.
- The hook checks that a lesson was written, and the script checks its form. Whether the lesson is good is for its judge.

## The Check

- Committed work with no look back refuses, with the questions and the counts.
- A contributor's refusal gives the command with `--beyond`, and another project's without it.
- A lesson written or judged by the script passes, called by its name or through a package script.
- A call the script refused, a command that only reads the script and a `Learned:` line in the reply refuse.
- A lesson open for more than a day refuses with its kind. One that is judged or newer passes, and so does a session without work of its own.
- A turn with no commit since the start or the last look back passes.
- Work after the last look back refuses, and its counts start there.
- After three look backs, the usual number stands beside the count.
- A commit of records and development docs alone passes.
- Twelve commits of docs pages alone pass, refuse once more calls failed than usual, and refuse at once where one also changes a code file.
- A turn a stop hook already refused passes.
- A repository with no commit and a missing transcript pass.
- Work with no look back refuses at the end of a transcript of 540 MB.
- A transcript that cannot be read passes, with a line to the user that names the crash.
