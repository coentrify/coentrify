# Wiki Page Check

The base script of a check that compiles every page a commit stages the way the wiki build does, and refuses a page the build would fail on, and its spec ([VitePress Wiki](../../standards/tooling/vitepress-wiki.md)).

## The Base Script

- `tools/scripts/wiki-page-check.mjs` in the installed package is the check. A project's pre-commit hook runs `node node_modules/coentrify/src/tools/scripts/wiki-page-check.mjs`, so an update brings every change to the check.
- A project that needs a check of its own marks `wiki-page-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- In the pre-commit hook, beside the hygiene checks, on every commit that stages a page.
- The wiki's root is the docs folder when it holds `.vitepress`, or the project's root when that holds it. A project with no VitePress wiki passes.
- A commit that stages no page loads nothing, so a commit of code costs no time.

## What It Does

- Each staged page the wiki serves, at its staged text, goes through the wiki's own markdown renderer, from the wiki's config, and Vue's template compiler, as the build compiles it.
- A page the wiki excludes is never read.
- A compiler error refuses, naming the page, the error, the text it stands at and the fix: a bare tag in code marks, `<name>`, and braces in a code block or under `v-pre`.
- A front matter that does not parse refuses, naming the page, the line, the error and the fix: a value that holds a colon and a space goes in quotes.
- A page is named once, by its first error, since the errors after it follow from it.
- The check takes well under a second, where a full wiki build takes tens of seconds, so a docs commit holds the wiki working without the build.

## The Check

- A page with `A <name> stands here.` refuses, naming the page, `Element is missing end tag` and the text from `<name>` on.
- A page with `<name>` in code marks, braces in a code block, front matter and closed html passes.
- A ticket with `size: large, uncut: every page changes at once` refuses, naming the page, line 3 and the quotes, and the other pages of the commit are still read. The same value in quotes passes.
- A page under a folder the wiki excludes passes, and so does a commit that stages code alone while a broken page waits unstaged.
- A page broken in its staged text and fixed in the working tree refuses, since the staged text is what lands.
- A project with no `.vitepress` passes.

### Braces

A page holding either of these lines refuses:

```md
Inline `{{ open` here.
Two {{ a b }} words.
```

- The line of inline code refuses once, naming `Interpolation end sign was not found`, since inline code compiles its braces.
- The line of words refuses, naming the expression that does not parse.
