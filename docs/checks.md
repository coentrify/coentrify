# Checks

The checks this repository runs on itself.

- `npm run build:wiki` fails on a dead link.
- `npm run lint:standards` fails when a standard is missing from the overview of its module, or a module from the standards overview.
- `npm run lint:standards` also fails on a heading with a lowercase word outside code, and on a hard-wrapped line, on every markdown page in the repository.
- `npm run lint:standards` fails on an overview line that leaves out what its standard's `Relevant for:` line names.
- `npm run lint:standards -- --why` prints every standard without a Why section.
- A part page is left out of that list. The title of a part page opens with the title of its parent before a colon, and the parent carries the Why. A part page keeps the word budget of a standard.
- `npm run lint:standards` fails on an anchor that names no heading of its page, slugged the way GitHub slugs it. The wiki slugs its headings the way GitHub does, from the one function in `tools/scripts/heading-slug.mjs`.
- `npm run lint:standards` fails on a semicolon in prose, a filler word such as `genuinely` or `truly`, and a British spelling, outside code, on every markdown page as well. A line with a DOI is a citation, which quotes a title as published, so its spelling passes.
- `npm run lint:standards` also fails on a standard that does not open with its rule, a Why that is not the first section, and a standard that does not end with Related.
- `npm run lint:standards -- --budget` prints every standard past its word budget: 600 for a standard, 1,200 for a template and 3,000 for a hub. A page that a module's `budget-exceptions.json` lists with `long: true` and its reason is kept long, and passes at any length. The budget message names the fix: split the standard into a part page or mark it long, and never cut its wording to make room.
- Every version has a page in `changelog/`, and `npm run lint:standards` fails when the overview there, or the page of an earlier series, does not list it.
- The version in progress has a migration page or says `- Migration: none`, and `npm run lint:standards` fails without either.
- The pre-commit hook refuses a commit that changes a standard without naming it on the page of the latest version.
- The pre-commit hook also refuses an added line on a markdown page, the changelog aside, on which a sentence or a list item opens with a personal pronoun: it, its, they, their, them, he, she, his or her. An older line passes until a commit touches it.
- `npm run changelog:standards` writes that list, and the line that counts it, from what changed since the last tag. With `-- --check` the command only fails when the page does not match.
- `npm run lint:standards` fails a version's page that holds a module's heading twice, such as a list written by hand beside the one the command wrote.
- The command stops at a line below the lists of standards, which a rebuild would drop, and names the line, so a summary's item is never lost.
- A standard that is back at its text in the latest version tag passes without a name: the hook refuses an entry for it, so the entry leaves the changelog in the same commit.
- Once the latest version is tagged, the hook refuses a change to a standard until the page of the next version is open.
- A clone without a version tag cannot tell, and the hook says so.
- The commit-msg hook refuses a commit whose subject is not a conventional commit, `type(scope): description`, with a type and a lowercase description as [Commits](../standards/commits/commits.md) names them. A merge commit that git writes passes. The commit-msg hook also refuses a line that opens with attribution, as the [Attribution Check](../tools/specs/attribution-check.md) says.
- The hooks are switched on once per clone, with `git config core.hooksPath .githooks`.
- `npm run test:scripts` runs the cases of every base script's spec against the script in a throwaway repository, with Node's own test runner, in a temporary folder that goes as the run ends ([Clean Run](../tools/specs/clean-run.md)). The wiki's deploy runs the cases first.
- One of those cases, `tests/tools/grown-project.test.mjs`, runs every script a hook or a commit waits for in a grown project, with 400 branches, 1,500 tickets, 200 days of log and a session of 12,000 entries. Each has five seconds. A new script fails the case until it is on the list, or says there why not ([A Check Runs At Full Size](../standards/tests/a-check-runs-at-full-size.md)).
- Another of those cases, `tests/tools/adopted-standards.test.mjs`, adopts every standard into a project whose docs hold its standards, and runs every check that reads a commit on that commit. No check may refuse the package's own pages.
- In a Claude Code session here, `.claude/settings.json` runs the Commit Gate, the base script `tools/scripts/commit-gate.mjs`, before every shell command. The commit gate refuses a commit that does not hang on its check with `&&`, a commit that follows a `git add` in the same command, one that skips the hooks and one in a script file git does not hold. The Wait Gate, `tools/scripts/wait-gate.mjs`, runs beside it and refuses a loop that polls a process by pattern, or waits on a file with no cap. The Memory Gate, `tools/scripts/memory-gate.mjs`, refuses a file tool's write into the harness's memory folder.
- `npm run check:specifics` has fresh agents read every standard changed since the last tag for content left over from one project, and fails on a finding. Each agent reads a share of at most 26 pages, up to four agents side by side, and the last line adds up what all of them found. An agent that does not finish or gives no count fails the check with exit code 2, whatever the others found. The agents read with the glossary and the standards' own vocabulary, so a term a standard defines is never a finding. With `-- --all` the agents read every standard, and with `-- <page>` the pages named. A version is called only once the check passes. A finding is read in full and weighed before anything else: an agent reads with a model, so a clean rerun never clears a finding an earlier run made.
- The Release the version workflow, `release.yml`, is started by hand when a version is called. The workflow tags main with the latest version in the changelog, publishes the release of that tag, and then publishes the package to npm as its trusted publisher, with no token kept anywhere.
- The page of a version opens with its summary, and the workflow fails without one.
- A tag without a release gets its release. The workflow fails when both exist.
- `npm run tag:version -- --notes` prints the release text and changes nothing.
- `npm run publish:npm` refuses a version that npm has already, a checkout that is not the version's tag, and a working tree with changes.
