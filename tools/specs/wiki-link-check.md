# Wiki Link Check

The base script of a hook that keeps a reply's links to the wiki on its `.local` name, and its spec ([VitePress Wiki](../../standards/tooling/vitepress-wiki.md#the-domain)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/wiki-link-check.mjs` in the installed package is the hook for Claude Code. A project that sets `wikiDomain` wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/wiki-link-check.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `wiki-link-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one.
- The hook reads the reply that ends the turn, `last_assistant_message` in the JSON the app hands it, or else the last reply in the transcript the JSON names.
- A project without `wikiDomain`, or whose `start:wiki` has no `--port`, passes every reply.

## What It Does

- The director reads the wiki from other devices on the local network, where a localhost address names that device, so a reply's link by localhost opens nothing.
- The hook refuses the end of a turn once when the reply's prose, outside code blocks and code spans, names the wiki's port on `localhost`, `127.0.0.1` or `0.0.0.0`, with or without its scheme.
- The refusal names VitePress Wiki and each such address beside its address on the wiki's name, with its path and no port, a sentence's closing point left out.
- A turn that goes on because a stop hook refused it is let through, so the corrected reply always gets out.
- The transcript is read from its end, and only as far back as the last reply, so its length never stops the hook.
- A hook that breaks down lets the turn end, and tells the user in one line.

## The Check

- With `wikiDomain` of `lamp` and `start:wiki` on `--port 41737`, a reply linking `http://localhost:41737/development/refine` refuses, naming `http://lamp.local/development/refine` and VitePress Wiki.
- A reply naming `localhost:41737` and `127.0.0.1:41737/changelog.` refuses, naming `http://lamp.local` and `http://lamp.local/changelog`.
- A reply naming `http://lamp.local/development/refine`, `http://localhost:5173` or `localhost:417370` passes, and so does one with the address in a code block or a code span.
- A project without `wikiDomain`, one whose `start:wiki` has no `--port`, and a turn a stop hook already refused, pass.
- Without `last_assistant_message`, the hook reads the last reply in the transcript.
- A refusable turn at the end of a transcript of 540 MB refuses.
- A transcript that cannot be read passes, with a line to the user that names the crash.
