# Logged Message Check

The base script of a hook that holds every message of the director to its request log entry, and its spec ([Request Log](../../standards/records/request-log.md)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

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
- The hook judges the session's folder, the `cwd` in the hook's input. A linked worktree passes, since the log is kept in the main checkout.

## What It Does

- The hook reads the director's latest message in the transcript the app names. In Claude Code, that is the last user entry whose `origin` is of kind `human`.
- Tool results, hook feedback, task notifications and messages of other sessions are no message of the director's.
- A transcript without the `origin` field passes, since a brief from another session carries none either.
- The message's moment is read in local time. The message's page is the one of its DEV day, which turns at 04:00, in `records/log/` under the docs folder ([The DEV Day](../../standards/records/the-dev-day.md)).
- The page holds the entry when it has a time heading at the message's minute or later in its DEV day, so 00:30 counts as later than 23:00.
- A missing page, or a page without such a heading, is refused once. The reason names the message's time, the page, The Request Log and the fix: run Log Append, write the entry under the heading it prints, then end the turn.
- A turn a stop hook already refused passes, so a failed entry never loops.

## The Check

- A page without the minute refuses, and the reason names The Request Log and Log Append.
- A missing page refuses.
- A heading at the minute passes, and so does a later one.
- A message at 01:10 counts toward the DEV day before: its page with 23:00 and 01:10 passes, and the page of its calendar date does not count.
- A turn already refused passes.
- A message of another session, a task notification and a tool result after the director's message are no message of the director's.
- A transcript without the `origin` field passes.
- A linked worktree passes.
- A project that keeps no request log passes.
