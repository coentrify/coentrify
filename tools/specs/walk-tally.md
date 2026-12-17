# Walk Tally

The base script that reads the trace of a thought walk and prints its findings, and its spec ([The Thought Walk](../../standards/tests/the-thought-walk.md)). The walk's thoughts are the model's judgment, and the counts and the findings are code.

## Parts

- The Base Script - where a project runs it
- The Trace - one step per line
- What It Does - the counts and the findings
- The Check - the cases

## The Base Script

- `tools/scripts/walk-tally.mjs` in the installed package runs as `node node_modules/coentrify/src/tools/scripts/walk-tally.mjs <trace.jsonl>`. An update brings every change to the script.
- Another stack builds the tally from this spec, and a project that needs one of its own marks `walk-tally` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## The Trace

- A trace is a JSON Lines file in `docs/records/walks/`, one step per line.
- `goal`, `need`, `expected` and `act` are text: the goal as the product states it, the need, where the user expects the answer, and what the user did next.
- `basis` says why the user expects it there: `convention` or `introduced`.
- `outcome` is `found`, `elsewhere`, `missing` or `deliberate`.
- A step found `elsewhere` names `where`, and a `deliberate` absence holds `introduced`, `true` or `false`.

## What It Does

- A line out of that shape refuses with exit 1, naming the line, the fault and The Thought Walk: Findings.
- A trace in shape prints its findings as markdown and exits 0, since a finding is a judgment for the project, never a failure.
- The first line counts the steps and the goals.
- A heading per kind of finding lists each one in trace order: Missing, Found Elsewhere, Not Introduced, Too Many Steps and Repeated.
- A goal is past its limit with more steps than `--max-steps`, 10 unless given.
- An act counts as one act whatever its case and spacing, and is past its limit when repeated more than `--max-repeats` times, 10 unless given.
- A trace without findings prints "No findings."
- A missing trace, an unknown flag or a limit under 1 refuses with exit 2 and the usage.

## The Check

- The calibration: a clock taken off the screen is listed as missing, and the intact design prints no findings.
- A need found elsewhere names where it was found.
- A deliberate absence not introduced is listed, and an introduced one is not.
- A goal of 11 steps is past the limit of 10, and within a given limit of 11.
- "Chop a tree" and "chop  a tree" are one act, past a limit of 3 at four times, and within the limit of 10.
- A step found elsewhere without `where`, a basis out of its list, a line that is no JSON and an empty act each refuse, naming the line.
- A limit of 0 and an unknown flag refuse with exit 2.
