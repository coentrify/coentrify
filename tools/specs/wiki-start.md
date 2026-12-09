# Wiki Start

The base script of a hook that keeps the project's wiki up, through a keeper that runs between session starts, and its spec ([VitePress Wiki](../../standards/tooling/vitepress-wiki.md)).

## Parts

- The Base Script - where a project wires it
- Where It Runs - every session but a cloud one
- The Keeper - the wiki kept up from the main checkout
- The Domain - the opt-in name on the network
- The Check - the cases

## The Base Script

- `tools/scripts/wiki-start.mjs` in the installed package is the hook for Claude Code. A project with a wiki wires it in `.claude/settings.json` as a `SessionStart` hook on `startup` that runs `node node_modules/coentrify/src/tools/scripts/wiki-start.mjs`. An update brings every change to the hook.
- The project's `stop:wiki` script runs the same base script with `--stop`, which ends the keeper and every part it started.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `wiki-start` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the start of every session on the director's machine, a worktree's session included.
- A cloud session starts nothing and says nothing, since its wiki is never reachable from the director's devices. Claude Code marks a cloud session with `CLAUDE_CODE_REMOTE`.
- A project with no VitePress wiki passes silently.

## The Keeper

- The hook starts the keeper, detached from the main checkout, where no keeper runs for the project, so the wiki is kept between session starts.
- The keeper runs once per project, its process id in `node_modules/.cache/coentrify/wiki-keeper.pid`, and its output and its parts' in `wiki.log` beside it.
- Every two seconds the keeper brings up each part wherever nothing answers in its place, the dev server first, by the project's `start:wiki` script.
- The port is the `--port` of `start:wiki`, or else the one the wiki's config names. Where something already answers on the port, the keeper starts no dev server, since the wiki is the one server reused where it answers ([Own Ports, Own Processes](../../standards/behavior/own-ports-own-processes.md)).
- A part that stops within ten seconds of its start waits longer before the next start, from a second, doubled after each quick stop, up to half a minute.
- `--stop` ends only the keeper the pid file names, read by its command line, and the keeper ends its parts and removes the pid file.
- The hook names the wiki's address, so the agent hands it over. A missing `start:wiki` or port is named with its fix. The hook never fails a session, and ends with exit code 0.

## The Domain

- With `wikiDomain` in `coentrify.json`, such as `lamp`, the wiki is also served at `http://lamp.local`, on this machine and on every device of the network.
- The keeper publishes the name over multicast DNS (mDNS), with `dns-sd` on macOS and `avahi-publish` on Linux, and publishes it again when the machine's address changes or the publisher stops.
- The address is that of a network port, Ethernet or Wi-Fi: `en*` on macOS, `eth*` and `wl*` on Linux. A VPN's or a tunnel's address is never published, nor a self-assigned one in 169.254.
- With no such address, nothing is published, and the hook says so.
- The machine's Caddy serves every project's wiki on port 80. The keeper writes the project's route, `~/.config/coentrify/caddy/sites/lamp.local.caddy`, under a Caddyfile that imports every site, and starts Caddy or reloads it when the route is new or Caddy is down.
- Caddy's output goes to a file, never a pipe, since `caddy start` leaves `caddy run` behind holding what it was handed, and a held pipe keeps the keeper from going on.
- The route rewrites the Host to `localhost:<port>`, since a dev server that checks its hosts, as Vite does, refuses the name.
- While the dev server is down, the route answers a page that says the wiki is starting, with status 503, which reloads into the wiki once it answers.
- The hook names the address with the machine's network IP and the port as well, for a device that does not resolve `.local`, such as an older Android phone.
- The hook names that address only where the dev server listens beyond the loopback, by `--host` in `start:wiki` or a host in the wiki's config. Elsewhere the hook names `--host` as the fix.
- A missing publisher or Caddy is named with its fix, and the network address stands in.

## The Check

- A session starts the keeper, the dev server answers on its port, and the hook names `at http://localhost:<port>, kept up by its keeper` and the log. `--stop` ends the keeper, the dev server and the pid file.
- A dev server killed after its start answers again within seconds, started anew.
- A second session starts no second keeper, and the pid file stays.
- With something answering on the port, the keeper starts no dev server.
- A cloud session starts nothing and prints nothing.
- A worktree's session keeps the wiki in the main checkout, never in the worktree.
- With no `--port` in `start:wiki`, the port comes from the wiki's config.
- A project with no wiki prints nothing. One with no `start:wiki`, or no port, is named with the fix and ends with exit code 0.
- With `wikiDomain` on Linux, the keeper runs `avahi-publish -a -R lamp.local <address>` and `caddy start`, the route and the Caddyfile are written, and the hook names both addresses.
- With `wikiDomain` and no Caddy, the fix is named and the network address stands in.
- The route sends the name to the port with the Host rewritten to `localhost:<port>`, and answers the starting page with status 503 on an error.
- A dev server on the loopback alone gets no network address, and the hook names `--host`.
- The address comes from a network port, never from a tunnel listed first, and a self-assigned address alone publishes nothing.
- The name is published again where none is published or the address changed, and never with no address.
