# Healing Append

The base script that adds one entry to the healing log, and its spec ([Healing Log](../../standards/records/healing-log.md)).

## The Base Script

- `tools/scripts/healing-append.mjs` in the installed package is the script. The agent runs `node node_modules/coentrify/src/tools/scripts/healing-append.mjs <log> <what went wrong> <what changed> [commit]` once the change is committed. An update brings every change to the script.
- A project that needs a script of its own marks `healing-append` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- The script takes the log, what went wrong, what changed, and the commit, which defaults to the current one.
- A named commit is resolved with `git rev-parse --verify --short <commit>^{commit}` in the log's repository and written short. One git does not know refuses and changes nothing.
- The script appends one line: `- <date> - <what went wrong> - <what changed> - <commit>`, with today's date.
- The script creates the log with its title when it does not exist.
- The script refuses an empty part, a part that holds ` - `, which would break the shape, and a semicolon, since one entry holds one change.

## The Check

- Two appends give two lines in the same shape, under the title.
- A part with ` - ` or a semicolon refuses and changes nothing.
- A named commit git knows is written in its short form, and a placeholder that names no commit, `abc1234` say, refuses, and the log stays as it was.
