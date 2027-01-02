# Parallel Agents: Joint Landings

Two branches whose long check runs play at once are landed as one, from that moment on, whatever files they touch. A single landing is in [Parallel Agents](parallel-agents.md#landing).

## Why

Each landing changes the trunk under the other branch, so both play their long runs again. Two branches can spend a day passing each other this way.

## The Joint Branch

- A joint landing is the way out once two long runs already play. A branch that has not started its run waits for its turn ([Ready Work Goes First](../tickets-workflow/ready-work-goes-first.md)).
- Two branches join, never more, so one red line never holds many finished tickets.
- One agent holds the joint branch, and the other hands its commits over.
- Every check the joined changes reach plays once, on the joint branch's head.
- A step that changes the trunk goes through a command that checks the verdict itself, never through a bare merge after a printed one.
- A judgment of a merged tree runs in a fresh process, so a stack that adds or removes tests is judged by the merged tree's own lists.

## The Closing Time

- A fixed time, set when the joint branch opens, closes it. What is not ready goes with the next one.
- A part that turns red with no plain cause comes off, and the rest lands.
- A branch that wants the trunk to itself gets a place in a row the conductor keeps.

## Related

- [Parallel Agents](parallel-agents.md)
- [Test Design: Run What A Change Reaches](../tests/test-design-run-what-a-change-reaches.md)
