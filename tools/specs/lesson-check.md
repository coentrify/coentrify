# Lesson Check

The base script of a hook that asks once, after work has landed, what went wrong that no step caught, and its spec ([Work Ends With A Look Back](../../standards/behavior/work-ends-with-a-look-back.md)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/lesson-check.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/lesson-check.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `lesson-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one, in the session's folder, the `cwd` in the hook's input.
- The hook judges what has landed since its last question, or since the start of the transcript where it never asked in this checkout.

## What It Does

### Landed Work

- Landed work is a commit, a merge or a pick this checkout made, by its own reflog, that the trunk has gained since the last question. The trunk is the branch `trunk` names in `coentrify.json`, here or on a remote, so a branch pushed onto it counts too.
- A pull request the agent merged, through `gh` or a tool named `merge_pull_request`, is a landing as well, since its commit is made on the server. Only a command that runs the merge counts, never a text that names one, such as a script written to a file.
- Work on a branch is never asked about, however much of it there is, and gets its question when it lands.
- What others landed is no work of the checkout, pulled or merged forward.
- Where the trunk's branch is missing, the branch checked out stands for it.
- The records and the development docs are never asked about.
- Pages of the docs alone, such as the director's answers written down one by one, bring the question only where more calls failed than the usual number. Any other file brings it at once.

### The Question

- The hook refuses the end of the turn once and asks: what went wrong on the way that no step caught? The reason names what landed, the director's messages and the tool calls that failed, which are read again first.
- "Nothing" ends the turn and is written nowhere, since a word typed because a hook asks for it proves nothing.
- For something, the reason holds the second question, how it could occur, and the command of the [Lesson](lesson.md) script with every part of a lesson.
- A lesson the script wrote or judged answers for the work before it, read from the call and its result in the transcript. A call through a package script, such as `npm run lesson`, counts by the line the script prints. A line in a reply counts for nothing.
- The director's acceptance and a correction ask for a lesson too, which no script can hear, so the agent holds that part by the standard.

### The Record

- The file `coentrify-look-back` in the checkout's own git folder holds the moment of the last question, the commits the trunk stood at then, and the failed calls of the latest nine stretches between two questions or lessons. A worktree has a file of its own.
- With three stretches or more, the middle number stands beside the count of failed calls as the usual one.
- A record that is broken, or that names a commit that is gone, starts over.

### Lessons That Wait

- In a session that committed work, on a branch or on the trunk, a lesson on `records/lessons.md` in the docs that waits more than a day to be judged refuses once a turn, with its kind and the command for the verdict.
- In a contributor project the lessons for other projects that are still to be filed are named with their page, ten at most, and the command that takes them off the list. The names stand beside the question after a landing. From the day after a lesson was written, its name alone refuses the end of a turn, once a turn.
- With `filing` on `review` that reason asks for the drafts, shown to the director in one list.
- One refusal holds everything asked at that moment.

### The Hook Itself

- The transcript is read from its end, and only as far back as the last question, so its length never stops the hook. Git answers for all commits in one call, so a long history costs a fraction of a second.
- A hook that breaks down lets the turn end, and tells the user in one line.
- A turn a stop hook already refused passes, so the hook asks and never loops. A landing in such a turn is asked about at the end of the next one.
- Whether a lesson is good is for its judge.

## The Check

- Work on the trunk refuses once, with the question, what landed and the counts. The next end of a turn passes with nothing written.
- A landing after that refuses again, and its counts start at the last question.
- Two commits on a branch pass with five failed calls, and refuse once the branch is merged onto the trunk a day later.
- A branch pushed onto the trunk refuses, and so does a pull request the agent merged. A merge that failed, a search for `gh pr merge`, a look at a merge's state and a script written to a file that holds the merge pass.
- What others landed, fetched and merged forward, passes.
- With `trunk: dev` a commit on `main` passes and one on `dev` refuses. With a trunk that is no branch, a commit refuses.
- A worktree made after the question passes.
- A lesson written or judged by the script passes, called by its name or through a package script. Work after it refuses, and its counts start there.
- A lesson written while the work stands on a branch passes, and the branch's landing in a later turn refuses.
- A call the script refused, a command that only reads the script and a `Learned:` line in the reply are no lesson.
- A commit of records and development docs alone passes, whatever failed.
- After stretches of 1, 3 and 2 failed calls, twelve commits of docs pages pass with two failed calls and refuse with three. One that also changes a code file refuses at once, and so does a script in the docs. A page with an accent in its name is a page.
- A branch merged forward is judged by all its commits, so one whose last commit is a page still refuses.
- A lesson open for more than a day refuses with its kind and without the question. One that is judged or newer passes, and so does a session without work of its own.
- In a contributor project a lesson of an earlier day refuses with its page where its Filed line reads `open`, reads `waits:` or is missing. One with an issue, one that reads `no:`, a dropped one and one in a project that is no contributor pass.
- A lesson of today passes on a branch, and is named beside the question once work landed.
- With `filing` on `review` the reason asks for the drafts in one list.
- A landing and a late lesson stand in one refusal. A contributor's command holds `--beyond`, and another project's does not.
- A turn a stop hook already refused passes, and the next one refuses.
- A repository with no commit and a missing transcript pass.
- A record cut short, and one that names a commit that is gone, refuse once and pass after.
- Landed work refuses at the end of a transcript of 540 MB.
- A transcript that cannot be read passes, with a line to the user that names the crash.
