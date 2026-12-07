# Sweeps Run As Structural Rewrites

A sweep finds every instance of a code pattern with a structural rule, one that matches the syntax tree, never the text. A mechanical sweep rewrites every instance with the same rule, and the rule then stays as a lint rule.

## Why

A sweep by hand, file by file, misses instances and spends a turn on what code can do. A text search breaks on whitespace, comments and nesting. A rule on the syntax tree finds every instance, and kept as a lint rule it stops the pattern coming back.

## How To Apply

### A Mechanical Sweep

- A sweep where every instance gets the same rewrite is a rule with a pattern and a fix.
- The rule's dry run prints a diff of every rewrite, and the diff is reviewed before the rule is applied.
- The applied rewrite goes through the project's checks like any other change.
- The rule stays in the project's rule folder as a lint rule, with severity `error` and a message naming its standard, so the lint refuses a new instance and its fix rewrites it.

### A Sweep That Needs Judgment

- A sweep where each instance needs a design choice, such as flags into one state type, uses the rule to list its instances alone.
- The list enumerates the sweep's debt ([Sweeps Enumerate Into Tech-Debt First](../behavior/sweeps-enumerate-into-tech-debt-first.md)), and an agent rewrites each instance.
- Once the sweep is done, the rule stays as a lint rule where it matches no correct code.

### The Tool

- The default is ast-grep: it parses many languages through tree-sitter, and one rule both rewrites and lints.
- `ast-grep run --pattern 'A' --rewrite 'B' --lang ts` prints the diff, and `-U` applies it.
- A rule file holds the pattern, the fix and the message, and `ast-grep scan` runs every rule in the folders `sgconfig.yml` names, exiting with an error on an `error` finding.
- A structural tool the project already has, such as Semgrep, Comby or OpenRewrite, takes the place of ast-grep.

## Related

- [Code Review Compounds Into Patterns And Sweeps](../behavior/code-review-compounds-into-patterns-and-sweeps.md)
- [Pre-Empt Recurring Code-Review Nits](../code/pre-empt-recurring-code-review-nits.md)
- [Use The Model Only For Judgment Calls](../behavior/general-working-rules.md#use-the-model-only-for-judgment-calls)
