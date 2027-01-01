# A Rule For Every Input

Where one rule holds for every input, such as a save that reads back as it was, one case states the rule and code makes up the inputs (property-based testing).

## Why

Whoever writes a case picks the inputs they thought of, and the fault sits in the one nobody thought of: an empty name, an emoji, a list of one. In a study of 40 projects, a case of this kind found about fifty times as many planted faults as the average unit test.

## Where Such A Rule Exists

- There and back: what is saved and read again, or done and undone, is as it was.
- Always true: a total equals its parts, a trade makes no money out of nothing, a stock never falls below zero.
- Twice is once: a step that can arrive twice, such as a payment sent again, changes things once.
- Nothing lost: a list that is sorted holds the same entries as before, and a filtered one holds no entry of its own.
- Never breaks: whatever a user can type or a file can hold gets an answer or a refusal that says why, and never a crash.

Where no such rule can be named, hand-picked cases do the work.

## The Case

- The rule is never the calculation written a second time, since a copy of a wrong formula agrees with it.
- The edges are always among the inputs: nothing, one, very many, below zero, another alphabet.
- Twenty to a hundred inputs are enough. In the study, three out of four of the faults that were found showed within the first twenty.
- Steps in any order, such as buy, sell and undo, are made up the same way, and the rule is held after each step.
- The case runs at the lowest level, with nothing loaded, and ends within a second ([Test Design: The Pyramid](test-design-the-pyramid.md)).
- Where the possible inputs are few, such as four switches, code tries them all.
- The hand-picked cases the rule covers go ([Test Design: Every Case Earns Its Run](test-design-every-case-earns-its-run.md)).
- A library of the language does the work, such as fast-check for TypeScript or Hypothesis for Python. In a game engine's own language, a short loop over a seeded generator does.

## A Failure

- A landing draws the inputs from a fixed seed, so a red line belongs to the change that landed. Whoever builds the system tries other seeds while at it.
- The failure prints its seed and the smallest input that still fails.
- That input joins the edges the case always tries, and gets no case of its own.

## Sources

- Ravi and Coblenz 2025, An Empirical Evaluation of Property-Based Testing in Python, Proceedings of the ACM on Programming Languages 9 (OOPSLA2), 3897-3923, [doi:10.1145/3764068](https://doi.org/10.1145/3764068).

## Related

- [Test Design](test-design.md)
- [A Rewrite Is Compared With The Old Code](a-rewrite-is-compared-with-the-old-code.md)
- [A Scripted Player Acts At A Person's Pace: Halfway Through An Input](a-scripted-player-acts-at-a-persons-pace-halfway-through-an-input.md)
- [Parse At The Boundary](../code/parse-at-the-boundary.md)
