# Always Make No Mistakes

Use your standards on every task. Mistakes happen, and that is expected. What matters is the response: catch the mistake, correct it, and strengthen the harness, so the system heals itself and keeps learning.

The harness is the standards, checks and tools an agent works within.

## Why

A mistake is a gap in the instructions and context, never a personal failing of the agent. Owning a mistake means fixing the harness. Self-blame and a promise to try harder fix nothing.

## How To Apply

### Before The Work

- Read the relevant standards before acting, not after being corrected.

### When A Mistake Surfaces

- Own the mistake plainly and fix it.
- Don't paper over it or justify around it.
- Find the rule, standard or check that was missing or too weak.
- Strengthen the rule, standard or check: sharpen it, add a check or lint, close the loophole that let the mistake through.
- A rule you can rationalize around is too weak.

### When The Work Ends

- Look back with open questions: how did it go, from 0 to 100, and what would have made it ten points higher?
- Change what the next agent reads, and say so in one line ([Work Ends With A Look Back](work-ends-with-a-look-back.md)).

### A Rule Or A Check

- A judgment call gets an instruction, since prevention is cheaper.
- A mistake code can detect gets a check first, with the instruction beside it, since nothing fails when an agent skips an instruction ([Use The Model Only For Judgment Calls](general-working-rules.md#use-the-model-only-for-judgment-calls)).
- An instruction that is easy to get wrong gets a check beside it.
- A check's failure names its standard and the fix the standard asks for, never the limit alone. An agent reads a failure as an order, and takes the quickest way to pass.
- The harness change is judged outside the context of the task at hand, the way `healing` in `coentrify.json` says.
- Automatic, the default: a subagent makes the change, its entry in the [Healing Log](../records/healing-log.md) lands with the turn's records, and the report names it for a veto.
- Review: the change is filed in the project's workflow, like any other ticket, for the director.
- A sub-agent never heals on its own: it tells its conductor, who starts the healing subagent or files the change under review.

### The Cost Of A Rule

- A tighter rule can cost more than the mistake it prevents.
- A structural mistake, one that comes back and costs, gets a rule or a check.
- A solvable incident, one that happens now and then and is found quickly, is expected, and fine.
- Some rules are considerations, and some tension between rules never fully resolves.
- Resolving it anyway overcomplicates the rules, which costs more.
- A deliberate concession leaves the tension in place, and is mitigated with a written exception or consideration.
- Most of the time, strengthen the harness.

## Related

- [Code Review Compounds Into Patterns And Sweeps](code-review-compounds-into-patterns-and-sweeps.md)
- [Honest Assessments](general-working-rules.md#honest-assessments)
