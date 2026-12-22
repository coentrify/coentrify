# Migrations

What a project changes in its own setup to reach a version: a hook to wire, a setting to add, a page to move. A version that asks for nothing has no page here.

- The [update](../../commands.md#coentrify-update) prints the migrations between a project's version and the installed one, oldest first, so nobody searches them.
- Each line opens with the projects it is for, and a line that is not for the project is skipped.
- Where two lines disagree, the later one holds.
- Checks and helpers to build again from a changed spec are named by the update itself, and stand in no migration.
