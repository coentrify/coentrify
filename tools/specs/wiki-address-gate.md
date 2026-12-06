# Wiki Address Gate

The base script of a hook that refuses a browser tool's call that would open the wiki by its `.local` name, and its spec ([VitePress Wiki](../../standards/tooling/vitepress-wiki.md#the-domain)).

## The Base Script

- `tools/scripts/wiki-address-gate.mjs` in the installed package is the hook for Claude Code. A project that sets `wikiDomain` wires it in `.claude/settings.json` as a `PreToolUse` hook on the matcher `mcp__.*(Claude_Browser|claude-in-chrome)__.*`, which takes every browser tool, that runs `node node_modules/coentrify/src/tools/scripts/wiki-address-gate.mjs`. The hook reads the JSON Claude Code hands it, and a refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `wiki-address-gate` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- Before every call of a browser tool, where the agent's app supports such a hook.
- A project without `wikiDomain` passes every call.

## What It Does

- The agent's browser asks the director to allow every site but localhost, so the wiki's `.local` name, which serves the director's devices, costs the director a click per page an agent opens.
- The hook refuses a call when any text value of its input, at any depth, is an address on the wiki's name, with or without its scheme: a navigate's address or a batch's step.
- A text that only names the host, such as a step's summary, passes.
- The refusal names VitePress Wiki and the wiki's localhost address, with the `--port` of `start:wiki` where it has one, which the browser opens without asking.

## The Check

- With `wikiDomain` of `lamp`, a navigate to `http://lamp.local/features/lamp` refuses, naming `http://localhost:41737` and VitePress Wiki.
- `lamp.local:80/changelog` without its scheme refuses, and so does a batch whose second step navigates to `https://LAMP.local`.
- A summary that names `lamp.local`, a navigate to `http://localhost:41737` and one to `http://lamplight.local/` pass.
- A project without `wikiDomain` passes a navigate to `http://lamp.local/`.
- The matcher takes `mcp__Claude_Browser__navigate`, `mcp__remote-devices__Claude_Browser__computer` and `mcp__claude-in-chrome__navigate`, and none of `Bash`, `WebFetch`, `mcp__claude-artifacts__read_artifact` and `mcp__computer-use__screenshot`.
