# Logged Message Check

The base script of a hook that holds every message of the director to its request log entry, and the entry to what the message taught, and its spec ([Request Log](../../standards/records/request-log.md)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## Parts

- The Base Script - where a project wires it
- Where It Runs - at the end of a turn
- What It Does - the message, the page and the refusal
- The Check - the cases

## The Base Script

- `tools/scripts/logged-message-check.mjs` in the installed package is the hook for Claude Code. A project that keeps the request log wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/logged-message-check.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `logged-message-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one.
- The hook runs only where `coentrify.json` lists `log` under `records`.
- The hook judges the session's folder, the `cwd` in the hook's input.
- In a linked worktree the hook reads the log of the main checkout, the folder of the git common dir, since the log is kept there and the director can message a session in a worktree directly.
- A main checkout that is not on disk, or holds no `coentrify.json`, passes.

## What It Does

- The hook reads the director's latest message in the transcript the app names. In Claude Code, that is the last user entry whose `origin` is of kind `human`.
- Tool results, hook feedback, task notifications and messages of other sessions are no message of the director's.
- An entry that holds no words once its system reminders are taken out is no message of the director's.
- An entry whose text opens with a tag the app wraps a typed shell command or its output in, such as `<bash-input>`, is no message of the director's.
- A transcript without the `origin` field passes, since a brief from another session carries none either.
- The message's moment is read in local time. The message's page is the one of its DEV day, which turns at 04:00, in `records/log/` under the docs folder ([The DEV Day](../../standards/records/the-dev-day.md)).
- The page holds the entry when it has a time heading at the message's minute or later in its DEV day, so 00:30 counts as later than 23:00.
- A missing page, or a page without such a heading, is refused once. The reason names the message's time, the page, The Request Log and the fix: run Log Append, write the entry under the heading it prints, then end the turn.
- An entry says what its message taught on a line of its own, plain or as a list item, that opens with `Lesson:` ([The Lesson Line](../../standards/behavior/work-ends-with-a-look-back-the-signal.md#the-lesson-line)).
- An answer is a link, a web address, `none:` with a reason in words, or a dash. Any other text, and an empty line, is refused, and one good line never covers an empty one beside it.
- Each message this session heard that day is asked, so none of several sent in a row is skipped. A message with no heading at its minute is asked under the next one.
- An entry before the page's first lesson line is left alone, apart from the latest message's, so a project is asked from its next message on.
- An entry of a message another session heard is not asked.
- The reason of the refusal names the time of each open entry, the three answers and the standard.
- The check cannot tell feedback from a go-ahead, and never opens the link.
- A turn a stop hook already refused passes, so a failed entry never loops.
- The transcript is read from its end, and only as far back as the day of the latest message, so its length never stops the hook.
- A hook that breaks down lets the turn end, and tells the user in one line.

## The Check

- A page without the minute refuses, and the reason names The Request Log and Log Append.
- A missing page refuses.
- A heading at the minute passes, and so does a later one.
- A message at 01:10 counts toward the DEV day before: its page with 23:00 and 01:10 passes, and the page of its calendar date does not count.
- A turn already refused passes.
- A message of another session, a task notification and a tool result after the director's message are no message of the director's.
- A transcript without the `origin` field passes.
- A linked worktree reads the main checkout's log: a page without the minute refuses, and one with it passes.
- A linked worktree whose main checkout holds no `coentrify.json` passes.
- An entry of system reminders alone, or a shell command typed into the chat, leaves the message before it the latest, and a reminder beside the director's words does not.
- An entry with no lesson line refuses, and the reason names its time and the three answers.
- A link, an address, `none:` with a reason and a dash each pass, plain and as a list item.
- An empty line, `none`, "none yet", `none:` with no reason and "noted" refuse, also beside a good line.
- Of three messages, the middle one without its line refuses by its time, and passes where the first lesson line comes after it.
- An entry of another session without its line passes.
- Two messages logged under one later heading are asked there.
- A page with Windows line ends reads the same.
- A project that keeps no request log passes.
- A refusable turn at the end of a transcript of 540 MB refuses.
- A transcript that cannot be read passes, with a line to the user that names the crash.
