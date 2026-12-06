# Wiki Start

The base script of a hook that brings up the project's wiki at the start of a session, wherever nothing answers on its port, and its spec ([VitePress Wiki](../../standards/tooling/vitepress-wiki.md)).

## Parts

- The Base Script - where a project wires it
- Where It Runs - every session but a cloud one
- What It Does - the wiki started once, from the main checkout
- The Domain - the opt-in name on the network
- The Check - the cases

## The Base Script

- `tools/scripts/wiki-start.mjs` in the installed package is the hook for Claude Code. A project with a wiki wires it in `.claude/settings.json` as a `SessionStart` hook on `startup` that runs `node node_modules/coentrify/src/tools/scripts/wiki-start.mjs`. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `wiki-start` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the start of every session on the director's machine, a worktree's session included.
- A cloud session starts nothing and says nothing, since its wiki is never reachable from the director's devices. Claude Code marks a cloud session with `CLAUDE_CODE_REMOTE`.
- A project with no VitePress wiki passes silently.

## What It Does

- The hook runs the project's `start:wiki` script from the main checkout, detached, so the wiki outlives the session, with its output in `node_modules/.cache/coentrify/wiki.log`.
- The port is the `--port` of `start:wiki`, or else the one the wiki's config names.
- Where something answers on the port, nothing starts, since the wiki is the one server reused where it answers ([Own Ports, Own Processes](../../standards/behavior/own-ports-own-processes.md)).
- The hook names the wiki's address either way, so the agent hands it over.
- A missing `start:wiki` or port is named with its fix. The hook never fails a session, and exits 0.

## The Domain

- With `wikiDomain` in `coentrify.json`, such as `lamp`, the wiki is also served at `http://lamp.local`, on this machine and on every device of the network.
- The hook announces the name over multicast DNS (mDNS), with `dns-sd` on macOS and `avahi-publish` on Linux, unless the name resolves already.
- The machine's Caddy serves every project's wiki on port 80. The hook writes the project's route, `~/.config/coentrify/caddy/sites/lamp.local.caddy`, under a Caddyfile that imports every site, and starts Caddy or reloads it when the route is new.
- The hook names the address with the machine's network IP and the port as well, for a device that does not resolve `.local`, such as an older Android phone.
- A missing publisher or Caddy is named with its fix, and the network address stands in.

## The Check

- With nothing on the port, `start:wiki` runs, detached, and the hook names `started at http://localhost:<port>` and the log.
- With something answering on the port, nothing starts, and the hook names `answers at http://localhost:<port>`.
- A cloud session starts nothing and prints nothing.
- A worktree's session starts the wiki in the main checkout, never in the worktree.
- With no `--port` in `start:wiki`, the port comes from the wiki's config.
- A project with no wiki prints nothing. One with no `start:wiki`, or no port, is named with the fix and exits 0.
- With `wikiDomain` on Linux, `avahi-publish -a -R lamp.local <address>` and `caddy start` run, the route and the Caddyfile are written, and the hook names both addresses.
- With `wikiDomain` and no Caddy, the fix is named and the network address stands in.
