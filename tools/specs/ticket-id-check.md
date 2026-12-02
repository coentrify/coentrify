# Ticket Id Check

The base script of a hook that refuses a commit of code or tests without a ticket's or a story's id as its scope, in a project on the tickets workflow, and its spec ([Ticket Scope](../../standards/commits/commits.md#ticket-scope)).

## The Base Script

- `tools/scripts/ticket-id-check.mjs` in the installed package is the check. A project's commit-msg hook runs `node node_modules/coentrify/src/tools/scripts/ticket-id-check.mjs "$1"` with the message file git hands it, so an update brings every change to the check.
- A project that needs a check of its own marks `ticket-id-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- As the commit-msg hook, beside the commitlint, on every commit.
- The hook reads the message and the staged files, and refuses with a message that names the rule and the form: `feat(FEAT-123): description`.

## What It Does

- The hook refuses a commit that stages code or tests unless the scope of its subject is a ticket's or a story's id.
- An id is a prefix the project's tickets use, a dash and a number.
- A commit of docs alone passes with a freeform scope, as a request log entry does.
- How the project tells code and tests from docs is its own, such as by folder or by file extension. The base script counts every staged file outside the docs folder as code or tests, a markdown file anywhere aside.
- A subject git writes for a merge passes, and a project on another workflow passes.

## The Check

- A commit of code with `feat(FEAT-123): the upload retries` passes.
- A merge with `feat(STORY-1): users sign up and sign in` passes.
- A commit of code with `feat(upload): the upload retries` refuses.
- A commit of code with `FEAT-123: the upload retries` refuses, since the id stands where the type goes.
- A commit of docs alone with `docs(log): the request of the day` passes.
