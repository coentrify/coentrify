# Flow

What the base scripts read off the tickets of a project on the flow, and the script that prints what waits for the director, with their spec ([The Flow](../../standards/flow/the-flow.md)).

## The Base Scripts

- `tools/scripts/flow.mjs` in the installed package works out the state of every ticket. Next Work, the Ready Work Gate and the studio's list read it, so all three say the same.
- `node node_modules/coentrify/src/tools/scripts/studio.mjs`, run from the root of the project, prints the one thing that waits for the director.
- The setting is `"workflow": "flow"` in `coentrify.json`.
- A project that needs a list of its own marks `studio` as `customized` under `checks` in `coentrify.json`.
- The cases under The Check run against the base scripts in coentrify's own tests.

## What Is Ready

- A ticket's `parent` names the ticket it is a part of. A `story` field reads the same, so a ticket from the tickets workflow is built with nothing changed.
- The `go` and the `priority` of a ticket reach every ticket under it, and a ticket's own priority goes before them.
- A ticket is over once it stands in the archive, or its Done part holds a Proof on the trunk. A Done part written on the trunk before the Proof existed counts too. One that `asks` for a pick or a recording is over once it has its `answer` as well.
- A ticket is ready once it has a go, every ticket under it is over and so is each one under its Depends On.
- A ticket with parts counts as small, since its parts are the cut.
- A ticket of a story whose page still names something under Depends On waits on it too.
- Tickets that wait on each other in a circle stand under Held Back, each with the other.

## Who Is At Work

- A builder is a linked worktree whose branch is named after a ticket that is not finished, such as `feat-12` or `worktree/feat-12-map`.
- A branch named after a ticket with parts holds every part under it, as a run does.
- An `agent` field that names somebody counts beside the worktrees.

## Next Work On The Flow

- Each ready ticket has a place of its own, in the order of [Next Work](next-work.md#the-order). An ask has begun once a ticket under it is finished, a part counts the days its ask was asked for, and a ticket goes further ahead the more tickets it sets free, those behind them included.
- What is held back names what it waits on, with "the director" beside a ticket whose answer is missing.

## The Gate On The Flow

- The [Ready Work Gate](ready-work-gate.md) refuses a launch on a ticket that still waits, and names what it waits on.
- The gate refuses a brief that holds no branch named after one of its tickets, since nobody would see that builder at work.
- A launch that names an ask takes the ready tickets under it.

## What Lands First On The Flow

- A branch with a worktree and parts of its batch left to build is at work, and holds nobody up ([What Lands Together](../../standards/flow/what-lands-together.md)).
- The branch waits to land once its batch is finished, once a finished part asks the director for a pick or a recording, or once a ticket outside the batch waits on a finished part.

## The Studio's List

- An entry is an open ticket with a go that has a Question, or a finished one that `asks` for something and has no `answer`.
- The first entry is printed whole: its id, its title, what it asks for, its page, what it shows and the tickets it sets free. After it comes the number of those that follow, and nothing else of them.
- The entry that sets the most free comes first, then the priority and the oldest go.
- An answered ticket still outside the archive is named, so no answer is left lying.
- A Question, a pick or a recording refuses with fewer than three sentences in its `read` field ([The Studio: A Fresh Reader](../../standards/tickets-workflow/the-studio-a-fresh-reader.md)).
- A path under `from` refuses where nothing stands there, and where its page opens with a line `Replaced by` above its first `##` heading ([A Round Starts From The Newest Version](../../standards/tickets-workflow/a-round-starts-from-the-newest-version.md)).
- An entry that shows nothing refuses, and so does one that asks for anything but pick, record, look, listen, read or play.

## The Check

- An ask with a part that has a part lists the lowest alone, and names the other two under Held Back.
- A ticket of an open story waits on the story its page names, until that one's tickets with a go are over.
- A part that is done sets its ticket free, up to the ask, and a dropped one in the archive holds nothing.
- Two free parts stand in line together, the one two others wait on first.
- A part takes the priority above it, and one with a low priority of its own stands behind.
- An ask with a finished part comes before an older one that has none.
- A ticket that asks for a pick holds the next one until its answer, and one that asks for a look holds nothing.
- Two tickets that wait on each other are named, and the script ends.
- A worktree on `feat-1` takes the ticket out of the line, and its removal brings the ticket back.
- The gate passes a part whose ask has the go, and refuses one without the branch, one that waits, one with no go above it, and one past the number of builders.
- An ask of size large is not marked to be cut once it has parts.
- A batch with one of four parts finished is left alone, and waits to land once all four are.
- A finished part another ask waits on, and one that asks for a pick, wait to land beside open parts.
- A next builder starts on the branch of a batch at work.
- The studio shows the entry that sets the most free, and counts the other two without naming them.
- A Question whose reader wrote two sentences and a pick with none refuse, and a look with none passes.
- An entry made from a replaced page and one made from a page that is gone refuse, and one made from two pages that stand passes.
- An answered ticket is named, and an entry with nothing to show or an unknown word refuses.
- A commit that archives parts passes under the id of the ticket they stand under.
- A part of a kind with no example refuses, and passes with a ticket for its system under it.

## Related

- [Next Work](next-work.md)
- [Ready Work Gate](ready-work-gate.md)
- [Kind Check](kind-check.md)
