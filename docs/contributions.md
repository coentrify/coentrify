# Contributions

How an issue or an addition to this repository is handled.

## An Issue

An issue takes the shape that [File A Change With Coentrify](../standards/behavior/file-a-change-with-coentrify.md) gives it, and holds no project details, since the repository is public.

## A Signal

A project files what it saw at once, on one case, since it can't know whether another project met the same thing. The weighing happens here.

- Each filing is first held against the open issues and the standards. A filing that says what an open one says is its second case.
- A signal that sounds good, contradicts nothing and is worth its cost goes in on its one case ([The Conduct](#the-conduct)).
- A signal needs a second case where one says too little: the cause could be the project's own, or the change would cost every project something for a mistake that may never come back. The issue then stays open, with a comment that says so and what a second case would show.
- The second case comes as a comment on the issue or as a filing of its own, and brings the signal up again.
- A signal that does not hold is closed with its reason.
- A signal that rests on a project's own exception is followed down to that exception first: what made the project build it, and does that still stand?
- Signals that say the same become one change, which closes them all.
- Many signals at first are how it should be. The count per version shows whether they settle.

## Closing An Issue

- When work from an issue lands, a comment on the issue says what was done, and names the version it ships in.
- A comment that solves the issue in another way than it proposed names what the project can drop: the exception, the hook or the check it built in the meantime. The version's migration page names that workaround too.
- The line on the version's changelog page links each issue it answers, one answered without a change included, since an update finds a project's exceptions by that link ([An Exception Has An End](../standards/behavior/an-exception-has-an-end.md)).
- An issue closes once every point in it is processed.
- An issue is read again, comments included, right before it closes.
- A closing keyword in a pull request closes the issue on merge, so it is used only once every point in the issue is processed.
- When only a remainder is left, the issue closes as well, and the remainder moves to an issue of its own.

## Branches

- Work toward a version happens on a branch named after that version, such as `version-0.0.5`.

## Calling A Version

- Before the director is asked to call a version, the open issues are listed again. The report says how many wait, those that need a second case apart, and names one that a project is stuck on.
- The call gives the version's line in `changelog/overview.md` its summary, in place of "the work toward".

## The Changelog

- Every standard a commit changes is named on the page of the version in progress, a link fixed in a rename included.
- `npm run changelog:standards` writes that list from git, so it is never kept by hand.
- `npm run hooks:pre-commit` runs the check on the staged files before the commit. The hook also reads the added lines for a pronoun that opens a sentence, which `lint:standards` alone passes, so the hook is run by hand before a commit is reported.
- A new version's page is written after `git fetch origin tag v<version>` of the last one. Without the tag the list repeats the last version's changes.
- `changelog/overview.md` lists the versions of the newest series alone. When a new series begins, the lines of the one before move to its own page, `changelog/0.9.md` say, and the index keeps one line for it under Earlier.

## Migrations

- A change a project has to make in its own setup stands in `changelog/migrations/<version>.md`: a hook to wire, a setting, a page to move, a hygiene check to add. The update prints those lines, so an update reads nothing else of the changelog.
- A line opens with the projects it is for, then says what to do: "Claude Code - wire the Update Watch as a `Stop` hook".
- A new hook or check is always a migration, since no update wires it.
- A changed spec is none, since the update names it by itself.
- A version that asks for nothing says `- Migration: none` on its page. `npm run lint:standards` fails while the version in progress says neither.

## The npm Package

- `npm/` holds the bin, the readme and the manifest of the `coentrify` package. The publish step adds the source under `src/`: the root pages but `CLAUDE.md`, and `standards/`, `tools/` and `changelog/`.
- The package's version is coentrify's version, taken from the latest page in `changelog/`.
- The Release the version workflow publishes the package right after it tags the version. By hand, `npm run publish:npm` publishes the package from a clean checkout of the tag, and `npm run publish:npm -- --dry-run` shows what would go out, from any checkout.

## The Conduct

This repository has no `coentrify.json` of its own, so a harness change here is always reviewed, by the steps of The Conduct.


- A change that sounds good, contradicts nothing and is worth its cost is put in on the agent's judgment, and the report names it.
- Use is the filter: a change that is off comes back as a filing, and the standard changes. No standard is marked as unproven, since each rests on something: a finding, the craft, the director or a product that was made.
- A change that looks wrong, contradicts a standard or drops a rule is brought to the director before it is applied. One change per message, and the next only after the director's go.
- A change's message holds five lines of a few words each: the ask, the context, the opinion, the cost and the recommendation. Detail only when the director asks.
- Changes that overlap, contradict or conflict are settled together, as one change.
- Weigh each change for the harmony of the whole system and flag what it strains: the session that filed it saw only its own work.
- A filing comes from one project on one machine, so its particulars become examples. A figure measured there stands per machine or follows the free capacity, a platform stands beside the others, and a person's experience gives way to the shared resource behind it.
- Tightening applies to format and filler only, not to the rule itself. Every trim is shown to the director old beside new before it lands, and a phrase that guards a rule, such as "never beside anything else", is no filler.
- A shift in content is the director's call, so surface it first, a rule it drops or loosens included, never only after it is applied.
- Apply format conventions mechanically.
- Surface improvement opportunities before acting, not as justification after.
- First pass: get the essence right. Edge cases come back if they bite during use.
- A released change is tried by the projects that run on it, and what is off comes back as a filing. The plan holds what is still to build, and never a trial to run.
- Standards are living docs. Revisit a standard when it does not fit.

## The Audit

Each change is weighed against these questions.

- Does its mistake come back, and does it cost? One that happens now and then and is found quickly is expected, and fine. One a model avoids with the standards it already has stays out, however often a project wrote it down.
- Is it easy to get wrong? Then a check that catches it is the fix, and the rule shrinks to a line pointing at it. A simple, obvious rule stays an instruction.
- Does another standard own it already, or contradict it? Then it merges there, and the conflict is settled once.
- Is it local to one standard, or structural across several? A structural change is weighed against the whole before any file is touched.
- Does it fit the budget? A standard at its budget is split into a part page before anything is added, or kept long with `long: true` and its reason where a split makes no sense. Wording is never cut to make room.
- Does it hold everywhere? A project specific stays in that project, in the examples as much as in the rule: no names, labels, words in another language, numbers or setups from one project.
- For a game law: which finding about people does it rest on? A law with none known is weighed again, or kept with that said.
