# VitePress Wiki

The project docs are served as a VitePress wiki on a fixed non-default port, started by one npm script, `start:wiki`, and brought up by a hook at the start of every session. The sidebar is generated from the docs folder, the pages hot reload, every image opens in a lightbox, and every page is compiled as the build compiles it at its commit, so a broken page never lands.

## Why

The director reviews the docs, changelogs, captures and reels in the wiki while the agent works.

## Setup

- The sidebar mirrors the docs folder tree ([Docs Folder Structure](../docs/docs-folder-structure.md)), generated, with no page listed by hand. Development alone reads by epic, story and ticket ([VitePress Wiki: Development](vitepress-wiki-development.md)).
- The root pages stand on top in the order they read, any other root page after them, so a new page never goes missing.
- Every folder is a collapsed group. The known folders come in a set order, any other folder after them.
- A sidebar group is never a page itself, since a group that links cannot be closed by clicking it again. A group's overview is the first item inside the dropdown, and reads Overview, so the group's name never repeats as its first item.
- A page's title is its H1, a folder's overview apart, and a spec nests collapsed under its feature.
- The links to the previous and next page keep the overview's H1, so a link never reads Overview alone.
- The record groups run newest first: the log, the activity, the playtests, the user tests and the changelog. The activity and log groups are titled Activity Log and Request Log.
- A new or deleted page is picked up in place: once the changes settle, the sidebar is rebuilt and the open pages reload. The server never restarts for a new or deleted page, since a burst of new pages would restart it over and over.
- The wiki has one config file, `.vitepress/config`, and a session never creates a second one.
- The watcher ignores the build output, its temporary files in `.vitepress/.temp`, the cache and the agents' worktrees inside the checkout, so an agent's work never reloads or restarts the wiki.
- The worktrees' folder is matched by its path in the checkout, never by a glob, since a glob such as `**/.claude/**` also matches a worktree's own path and leaves a server started there watching nothing: a function in `server.watch.ignored`, `(file) => file === agents || file.startsWith(agents + '/')`, where `agents` is the checkout's `.claude` folder.
- A test of the wiki's config holds that the watcher ignores a page under `<checkout>/.claude/worktrees/x/docs/` and watches one under `<checkout>/docs/`, for a checkout whose own path holds `.claude` too.
- A build on a shared tree runs one at a time ([Parallel Agents](parallel-agents.md#landing)).
- Every image enlarges on a click to the full window width, so the director judges a capture at full size. The arrow keys walk the page's images, Escape or a click closes the enlarged image, a counter shows the position, and the hidden state has its own display rule.
- Local search, last updated dates and clean URLs are on.
- A closed folder's links are rendered once it is opened, so the build stays fast as the wiki grows ([VitePress Wiki: A Large Wiki](vitepress-wiki-a-large-wiki.md)).
- A hosted build clones the full history with its tags, since the wiki reads its dates, its order and its versions from git.
- The wiki's config fails a build in CI on a shallow clone, and names the fix: `fetch-depth: 0`, or `git fetch --unshallow --tags` before the build.
- Headings are slugged as GitHub slugs them, set once in the config, so an anchor holds on GitHub, in an editor and the wiki. A log heading `## 12:57` links as `#1257`.
- The dev server sends `Cache-Control: no-store`, so the director never reviews a stale image.
- Videos sit in the public folder and embed with a plain video tag.
- A bare word in angle brackets in a page, `<name>`, reads as an html tag and fails the build. A bare word in angle brackets goes in code marks.
- Braces in a page, inline code included, read as a Vue expression and fail the build unless they parse. Braces go in a code block or under `v-pre`.
- The Wiki Page Check, a base script in the tools, compiles each page a commit stages and refuses one the build would fail on.
- The URL with the port is the bookmark, or the project's `.local` name where `wikiDomain` asks for it.

## The Domain

- With `wikiDomain` in `coentrify.json`, such as `lamp`, the wiki is also served at `http://lamp.local`, on this machine and on every device of the local network, phones included. The setting is the director's, since it opens the wiki to the network.
- The name is announced over multicast DNS, and one Caddy per machine serves every project's wiki on port 80, each on its own name, while the wiki keeps its own port behind it.
- While the dev server restarts, the name answers a page that says the wiki is starting, which reloads into the wiki once it answers.
- A device that does not resolve `.local`, such as an older Android phone, opens the wiki by the machine's network address and the port. The dev server then listens on the network, by `--host` in `start:wiki` or `server.host` in the wiki's config.
- An agent opens the wiki by its localhost address and the port, never by the name, since the agent's browser asks the director to allow every site but localhost. The Wiki Address Gate, a base script in the tools, refuses a browser tool's call on the name.
- A link to a wiki page in a reply to the director uses the name with no port, such as `http://lamp.local/development/refine`, since the director reads from devices where localhost names the device itself. The Wiki Link Check, a base script in the tools, refuses a reply that links the wiki by localhost.
- A hosts-file domain is never the way, since it reaches this machine alone and is kept by hand.

## How To Apply

- Set the wiki up on day one with the docs skeleton, before any feature.
- The Wiki Start hook, a base script in the tools, starts a keeper at the start of a session, where none runs, which keeps the dev server and the domain up from the main checkout between session starts, restarting any part that stops. The `stop:wiki` script ends the keeper. A cloud session starts nothing, since its wiki is never reachable.
- At session start, hand over the wiki's address the hook names. The wiki keeps running after the session ([Own Ports, Own Processes](../behavior/own-ports-own-processes.md)).
- Keep the config generic, with no hand-kept page lists.
- A full wiki cleanup check against the product as it is is filed as work at each version's close: stale names, drifted references, duplicated facts, the reconstructed history checked against the changelogs.
- Verify a theme change on a fresh navigation, with a page at rest and one with the feature in use, by what is painted ([Hidden Attribute Loses To Display](../web/hidden-attribute-loses-to-display.md)). A hot reload replaces a page's images without the lightbox listeners, so a stale page reads as a broken lightbox.

## Related

- [Changelog Per Version](../records/changelog-per-version.md)
