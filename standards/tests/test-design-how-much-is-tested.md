# Test Design: How Much Is Tested

How much of a product's checks plays, and when, is the director's choice, in one word: `testing` in `coentrify.json` ([coentrify.json](../../coentrify-json.md#the-file)).

## Why

Each standing run looks cheap on the day it is added. Together they can take hours of the machine the director works on, and no question ever showed anybody the price.

## The Choice

- `own`: each thing is tested by itself. A change plays the cases of what it changed, and nothing ever plays every case.
- `whole`: a change plays the same cases, and every case also plays on a schedule and before a version's tag.
- Left out, `testing` is `whole`, so no project loses a run without anybody's word.
- The onboarding asks for the choice once, with the minutes each takes ([Recommendations](../../recommendations.md#testing)).
- The director alone changes it.

## Own

- A thing is proven from its spec, each line at the lowest level that can hold it ([The Pyramid](test-design-the-browser-suite.md#the-pyramid)).
- A change to a file everything rests on plays a short fixed list, which the testing doc names: the product starts, and one way through it works.
- The build is made once, where a version is released, and one or two checks play on that build, for what only the build can show, such as a save that survives a restart.
- A variant of a check, such as hurried input or another frame rate, plays while the thing it tests is built or changed, and has no run of its own.
- Nothing plays on a schedule, and no version's close plays every suite.
- What `own` gives up is a fault two parts make together that no case of either holds. The director or a user meets it, and it becomes a case of the part it belongs to.

## Whole

- The full run, the tag gate over every suite and the suite's time budget hold as their pages say ([Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md#the-full-run)).
- A page that speaks of the full run, or of every suite at a version's close, speaks of a project on `whole`.

## A New Standing Run

- A run that would play by itself from then on, or a check that makes every landing or release minutes longer, is shown to the director before it is built: what it finds, how long it takes and how often it plays.
- A standard, a filing or an update is never reason enough to add one.
- The testing doc lists each standing run with its minutes, so their sum is read in one place.

## Related

- [Test Design](test-design.md)
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)
- [Landing](../../tools/specs/landing.md#tag-gate)
