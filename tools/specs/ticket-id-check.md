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
- An id of the workflow's types that no page of the development docs holds refuses, naming the id. The page is looked for in the working tree, the archive included, and on the trunk, by the `id` in its front matter or by its file's name. A project that holds no page with an id yet is asked nothing of the kind.
- A commit of docs alone passes with a freeform scope, as a request log entry does.
- How the project tells code and tests from docs is its own, such as by folder or by file extension. The base script counts every staged file outside the docs folder as code or tests, a markdown file anywhere aside, and every file of the wiki's own folders inside the docs, `.vitepress` and `public`.
- A commit brings a page into the archive when it adds the page there, or renames it into the archive from outside. Such a commit takes the id of a page it archives as its scope, read from the file's name, such as FEAT-12 from `feat-12-the-hall.md`. A story's verdict that archives several pages takes the id of any of them.
- A commit whose archived pages all name one story in their `story` field, or one ticket in their `parent` field, passes under that story's id, so a story's landing that archives several of its tickets lands under the story.
- An edit of a page already in the archive, such as a repointed link, and a page renamed inside the archive ask nothing of the scope.
- A subject git writes for a merge passes, and a project on another workflow passes.

## The Check

- A commit of code with `feat(FEAT-123): the upload retries` passes.
- A merge with `feat(STORY-1): users sign up and sign in` passes.
- In a project that holds FEAT-12, a commit of code under FEAT-21 or FEAT-1 refuses, naming the id. A commit under the id of a page it brings itself, of an archived page, or of a page only the trunk holds passes.
- A commit of code with `feat(upload): the upload retries` refuses.
- A commit of code with `FEAT-123: the upload retries` refuses, since the id stands where the type goes.
- A commit of docs alone with `docs(log): the request of the day` passes.
- A commit of `docs/.vitepress/theme/lists.mjs` with `docs(wiki): the lists move` refuses.
- A commit that adds `docs/development/archive/features/feat-12-the-hall.md` with `docs(tickets): the hall lands` refuses, and passes with `docs(FEAT-12): the hall lands`.
- A commit that archives a story and its tickets passes with the story's id.
- A page renamed inside the archive passes with a freeform scope.
- A merge that archives DEBT-56 and DEBT-57, both of STORY-84, passes with `merge(STORY-84): ...`, and refuses with `merge(STORY-85): ...`, naming both.
- A merge that edits a line of an archived page passes with any scope, and a page it adds to the archive under another id still refuses.
