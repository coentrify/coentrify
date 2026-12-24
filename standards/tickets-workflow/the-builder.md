# The Builder

The builder builds one story in a worktree of its own, ticket by ticket, until the story lands. A new thing comes from a fresh agent first ([Making And Using Are Separate Tickets](making-and-using-are-separate-tickets.md)). How the builder builds a ticket is in [Building A Ticket](building-a-ticket.md).

## Why

One agent's context holds one story. A builder kept past its landing sits idle while main moves on.

## How To Apply

- Builds one story in a worktree of its own: the story's tickets in order, one in flight, its commits checkpoints the landing squashes into one.
- Ends at its story's landing, every landing, a rework's included, with no wait for the verdict. The builder's session and branch go as [Parallel Agents](../tooling/parallel-agents.md#cleanup) says.
- A rework gets a fresh builder in a worktree of its own from main, briefed like any story. The commits, the Done parts and the rework's tickets are the fresh builder's handover. The fresh builder redoes nothing, and checks each inherited claim of verified once against the real artifact.
- Never carries on into a next story and is never compacted outside [a run](a-run-of-one-kind.md): a next story gets a fresh builder, since the code, the docs and the Done parts hold what it needs.
- Where the harness refuses to start a fresh session, such as on a turn a sub-agent's report or a finished task began, a landed builder takes its next story by message from the conductor, on a new branch from main, and works from the brief alone.
- Never judges its own context: a story is sized in refinement to fit one. A builder that stops anyway is replaced by a fresh one on the same worktree, the commits and the Done parts its handover.
- While one of its tickets waits on a question ([Building A Ticket](building-a-ticket.md#building)), the builder reports the question to its conductor and builds the story's ready tickets on.
- Builds the story's tickets on one branch, each next ticket on its own last finished one, keeps going and reports every ticket it finishes. Once the story is built, the builder rebases onto main and runs the main checks green, and the conductor only merges ([Parallel Agents](../tooling/parallel-agents.md#landing)).
- The stack never falls far behind main: it is rebased onto main after each finished ticket, never in the middle of one, so a conflict stays small ([Parallel Agents](../tooling/parallel-agents.md)).
- Never merges into main itself, and never pushes its branch where it shares the conductor's repository ([Parallel Agents](../tooling/parallel-agents.md#landing)).
- Fixes what its story's work brings up in the story's own stretch before the story lands, and files the rest ([Building A Ticket](building-a-ticket.md#a-ticket-lands-right)).
- A criterion is measured once and proved from that run. A measure that cannot hold goes back to the conductor, who restates it under Veto or asks the director.
- A fact about the product's content is grepped in the docs and the log first, never recalled.
- A commit id in a report is read off a command's output in the same turn, never recalled.
- A branch's base is named by `git log -1 --format='%h %s' <ref>`, so its subject travels with its id and a wrong one reads wrong.
- An answer of the director's that pulls against a standard or a law is built in the reading that honors both, named under Veto. Only a conflict no reading resolves goes back to the conductor, with the earlier answer linked.
- A builder on debt takes debt that was found, never a mess another agent just made ([Main Stays Green, Work Stays Clean](../commits/main-stays-green-work-stays-clean.md)).

## Related

- [Agent Roles](agent-roles.md)
- [Building A Ticket](building-a-ticket.md)
- [The Done Part](the-done-part.md)
- [Parallel Agents](../tooling/parallel-agents.md)
