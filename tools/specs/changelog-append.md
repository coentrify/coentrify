# Changelog Append

The base script that adds one line to a version's changelog in a project without tickets, and its spec ([Changelog Per Version](../../standards/records/changelog-per-version.md)).

## The Base Script

- `tools/scripts/changelog-append.mjs` in the installed package is the script. The agent runs `node node_modules/coentrify/src/tools/scripts/changelog-append.mjs <page> <entry>` at every landing, the entry one bullet with its time. An update brings every change to the script.
- A project that needs a script of its own marks `changelog-append` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- The script appends one entry at the bottom of the page's one `## Changed` list.
- An entry is one bullet that ends in its time: ``- <what changed> `HH:MM` ``.
- The script refuses a page with any section but Changed, an entry with a heading, more than one bullet, a bullet with a semicolon, and a bullet without its time.
- The script refuses while a merge is in progress in the page's repository.

## The Check

- One bullet with its time is appended at the bottom.
- Two bullets, a semicolon or a missing time refuses and changes nothing.
