# Walk Replay

The base script that runs the trace of a thought walk again on a world graph, in code with no model, and its spec ([The Thought Walk: Findings](../../standards/tests/the-thought-walk-replay.md)). A walk on a graph becomes a regression test of the part it walked.

## Parts

- The Base Script - where a project runs it
- What It Does - each step again, and what breaks
- The Check - the cases

## The Base Script

- `tools/scripts/walk-replay.mjs` in the installed package runs as `node node_modules/coentrify/src/tools/scripts/walk-replay.mjs <trace.jsonl> --world <graph.json>`. An update brings every change to the script.
- The trace is one the Thought Walk wrote on a world graph, and the graph is the part as the World Graph compiles it now.
- Another stack builds the replay from this spec, and a project that needs one of its own marks `walk-replay` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## What It Does

- The replay starts at the graph's start, with the values every node holds at the start.
- The first step reads the start as the walk did: its look, and what is on screen and at hand.
- Each later step goes again to the thing the walk routed it to, by the kind it took: a look reads the thing, and a move reads it and moves there where the place leads to it.
- A step the walk routed to nothing is replayed as holding, since the routing was a model's judgment.
- A use plays a model's rules, so only whether the thing still has a rule is compared.
- After each step, the values the walk set are set again, so a later look shows what it showed on the walk.
- A step breaks when its thing is gone or out of reach where the replay stands, when a use's thing has no rule left, or when a value the walk set is one the graph no longer holds.
- A look that reads otherwise than on the walk is listed with what it was and what it is, and passes, since a design may reword a thing.
- A use the walk found without a rule, a part left undefined, that has a rule now is listed as closed.
- The first line counts the steps, those that hold, those that read otherwise and those that broke, and a heading per kind lists each with its step: Broken, Read Otherwise and Closed.
- A replay with a step broken exits 1, and any other exits 0.
- A last line that stops the walk is no step, and is skipped.
- A missing trace or graph, a graph without its start among its nodes, a line with no step number, or arguments other than a trace and `--world` refuse with exit 2 and the usage.

## The Check

- A walk replayed on the graph it walked holds at every step, a value it set read again by a later look, and exits 0.
- A clock reworded reads otherwise at both looks, with what it was and what it is, and exits 0.
- An axe gone breaks its use, and a beach whose path to the fork is cut breaks the move and the use after it, each exiting 1.
- An axe with no rule left breaks its use, and a sign the walk found without a rule that has one now is closed.
- A clock that no longer holds the time the walk set breaks the step that set it.
- No world, a missing graph, a graph without its start, and a line with no step refuse with exit 2.
