# Overview

The Tests standards: test design.

- [A Bug's Test Reproduces With Real Input](a-bugs-test-reproduces-with-real-input.md) - a bug's test uses real input and is seen failing first
- [A Check Runs At Full Size](a-check-runs-at-full-size.md) - whatever others wait for is timed once in a project as large as the largest it will meet, against a limit
- [A Scripted Player Acts At A Person's Pace](a-scripted-player-acts-at-a-persons-pace.md) - for a product checked by scripted end-to-end play: one driver waits a seeded, person-like delay in the product's own time, and a fuzz pass tries input early, late and twice
- [Bracket State Changes With Contrast Assertions](bracket-state-changes-with-contrast-assertions.md) - assert both states before and after a change
- [Gestures In Tests](gestures-in-tests.md) - one dispatcher test for both gestures, device-appropriate defaults
- [Implementation-Agnostic Assertions](implementation-agnostic-assertions.md) - assert what the user perceives
- [Implementation-Agnostic Locators](implementation-agnostic-locators.md) - locate by role, label and text
- [Realistic Test Data Variance](realistic-test-data-variance.md) - seeds vary every dimension a feature acts on
- [Seed Surfaces Every State On Page 1](seed-surfaces-every-state-on-page-1.md) - the seed's first page shows every state a test names
- [Test Design](test-design.md) - a test profile per app-shield layer, independent tests, every case catching what no other does, one mock layer
- [Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md) - each case catches what no other does, passes a change to the internals and fails a change to the behavior, runs once and checks a line
- [Test Design: Picking Inside A File](test-design-picking-inside-a-file.md) - a change no check reads picks nothing: a comment, a blank line, or a settings key no check reads
- [Test Design: Picking Inside A List](test-design-picking-inside-a-list.md) - a changed entry of a shared list asks for its own checks, never for those of the whole list
- [Test Design: Records Come From The Product](test-design-records-come-from-the-product.md) - a test makes its records through the product's own constructor and sets only what its case is about, so a field added later breaks nothing
- [Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md) - a change runs the checks its files reach, each case once, a pass carried across a rebase, and every check on main on a schedule
- [Test Design: The Browser Suite](test-design-the-browser-suite.md) - most checks in unit tests, the browser suite for what needs the running product, reached by seeded state, within its own time budget
- [Test The System Behind A Mock](test-the-system-behind-a-mock.md) - a spec test of its own for the real system. Where no test can run, a spec and recorded manual tests are the proof
- [Tests Craft Terms](tests-craft-terms.md) - the established terms of the crafts the Tests standards cover, such as assertions and locators, simulated playtesting, test data
- [The Gap Analysis Of Docs, Specs And Cases](the-gap-analysis-of-docs-specs-and-cases.md) - every spec line has one case at the lowest level, every case a line, and a check that cannot fail is removed
- [The Thought Walk](the-thought-walk.md) - a player who knows nothing walks the design in a loop of questions, options and results, its memory in code and each step a small model's
- [The Thought Walk: Dream Walking](the-thought-walk-dream-walking.md) - the world dreamed up from a seed as the player plays, each outcome the one most entertaining in the long run
- [The Thought Walk: Findings](the-thought-walk-findings.md) - the trace read by code into the tension and the findings, each refined so its answer fits the product
- [The Thought Walk: Fun](the-thought-walk-fun.md) - for a product meant to be enjoyed, such as a game: the fun and the discoveries of each place beside the turns lost there, so a mend never takes the finding out away
- [The Thought Walk: In Phases](the-thought-walk-in-phases.md) - a long product walked phase by phase, each player starting from a saved state with the memory of the ones before
- [The Thought Walk: Personas](the-thought-walk-personas.md) - a kind of player, a short list of flavor picks given only to the step that picks what to chase
- [The Thought Walk: Readers Of Stills](the-thought-walk-readers-of-stills.md) - several cold readers each judge a few pictures of one stretch in minutes, before and after a change
- [The Thought Walk: Signals](the-thought-walk-signals.md) - every finding a signal, refined toward the design, the visuals, the HUD, the context, the persona or the walk itself
- [The Thought Walk: Skills](the-thought-walk-skills.md) - a move that works alike twice, run again as a habit with no model call for the pick
- [The Thought Walk: Struggle](the-thought-walk-struggle.md) - frustration from tries that answer nothing, boredom from results that repeat, and a question given up
- [The Thought Walk: The Dream Judge](the-thought-walk-dream-judge.md) - the outcome most entertaining in the long run, a hope fulfilled, delayed or twisted, and a judge out of balance named
- [The Thought Walk: The Memory](the-thought-walk-memory.md) - a few questions and facts on the mind, the rest in long-term memory, recalled by a cue
- [The Thought Walk: The Player](the-thought-walk-player.md) - one loop of baby steps, a memory in code, and a fresh brief to a small model at every step
- [The Thought Walk: The Replay](the-thought-walk-replay.md) - a walk on a world graph run again in code, a regression test of the part it walked
- [The Thought Walk: The Screen](the-thought-walk-the-screen.md) - a cold player plays the running product by its picture alone, through real inputs
- [The Thought Walk: The World](the-thought-walk-the-world.md) - the text of the design, a graph of one part or the build, which never hints and names what the design leaves open
- [The Thought Walk: Two Reports](the-thought-walk-two-reports.md) - what happened and what it may mean are told apart, and nothing is a full answer to a signal
