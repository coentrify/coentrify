# Log Append

The base script that adds the heading of a message to the request log, on the page of its DEV day, and its spec ([Request Log](../../standards/records/request-log.md), [The DEV Day](../../standards/records/the-dev-day.md)).

## The Base Script

- `tools/scripts/log-append.mjs` in the installed package is the script. The agent runs `node node_modules/coentrify/src/tools/scripts/log-append.mjs` for every message, before its entry is written, and writes the entry under the heading the script prints. `--at <YYYY-MM-DDTHH:MM>` stands in for the clock. An update brings every change to the script.
- A project that needs a script of its own marks `log-append` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- The script picks the page by the DEV day's date. Before 04:00 local time the date is the day before, so a session past midnight stays on its page.
- A page that does not exist yet opens with its H1, the date and its DEV day: `# 2026-09-14 - DEV day 6`.
- The DEV day goes on from the newest page that carries one: its day, the days with a commit since, read from git and each turning at 04:00, and the new day itself. A log without such a page starts at DEV day 1.
- The script appends the time heading from the clock, `## HH:MM`, and prints the page, for the agent to write the entry under it.
- When the page's last time heading already carries the minute, the script appends nothing and prints the page, so one minute stays one entry with one anchor, and the agent writes the next message under that entry.
- `--help` prints the usage and changes nothing, and any argument other than `--at <moment>` refuses, names the usage and changes nothing.

## The Check

- At 21:00 on 2026-09-14, it appends to `2026-09-14.md`.
- At 00:30 on 2026-09-15, it appends `## 00:30` to `2026-09-14.md`.
- At 04:10 on 2026-09-15, with no page for that date, it opens `2026-09-15.md` with its H1 and the next DEV day.
- A commit at 01:00 on 2026-09-15 counts toward 2026-09-14.
- A day without a commit adds nothing to the count.
- With pages of DEV day 14 and 15, none of DEV day 1 and one day with a commit since, the new page opens on DEV day 17.
- With a history that starts after DEV day 1, such as a shallow clone, the count goes on from the newest page.
- At 15:21, with `## 15:21` the page's last heading, the script appends nothing and prints the page. At 15:22 it appends `## 15:22`.
- `--help` prints the usage and leaves the log as it was, `--now` refuses and leaves the log as it was, and `--at 2026-01-05T10:00` appends its heading.
