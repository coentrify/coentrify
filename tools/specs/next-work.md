# Next Work

The base script that prints the work that waits for a builder in the order it is built, and its spec ([What Is Built Next](../../standards/tickets-workflow/what-is-built-next.md)).

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/next-work.mjs`, run from the root of a project on the tickets workflow, prints the line, a story or a ticket outside a story per place.
- The [Ready Work Gate](ready-work-gate.md#whose-turn) reads the same order, so a conductor never works it out by hand.
- A project that needs an order of its own marks `next-work` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## The Free Places

- `--free` prints how many builder places are free, such as `2 of 3 builder places are free`, and as many of the first in line. A landing prints it among its last lines ([Landing](landing.md#merge)), since a place falls free there.
- A builder at work counts by its ticket, the way the gate counts ([Ready Work Gate](ready-work-gate.md#how-many)). A builder that thinks or writes runs nothing a list of processes could show.
- Nothing shows while every place is taken, while nothing is in line, or while finished work waits to land, since no builder starts then.
- The line only tells, and refuses nothing. Fewer builders can be right.

## What Is In Line

- A ticket outside the archive with its go, no Done part written on the trunk, no Proof in the working tree or on any branch, no agent, no `aside`, no Question and no To Refine.
- A story stands once, with its tickets left to build, and leaves the line while a builder holds one of them.
- A story whose page names a story under Depends On is in line once each ticket of that one with a go is finished on the trunk, and at least one is, a rework apart. A ticket without a go holds nothing up.
- A story can wait on one ticket, which holds it until that ticket is finished on the trunk. A ticket outside a story waits the same way, by its own Depends On.
- A ticket whose id stands in the scope of a commit on a local branch is marked `begun on` that branch, so nobody builds it a second time.
- A commit whose subject the trunk holds too marks nothing, since it has landed under another hash. Neither does a `docs` commit on a feature, a bug, a debt or a heal ticket, which only files its page. On a docs ticket, a spike or a design ticket the page is the work, so a `docs` commit counts.

## What Comes First

- The numbered lines under `## First` in `<docs>/development/roadmap.md` are the director's order, each a name up to its colon and the ids it needs: tickets, stories, epics, or an ask on the flow ([What Comes First](../../standards/tickets-workflow/what-is-built-next-what-comes-first.md)).
- A ticket belongs to the first line that names it, its story, its epic or an ask above it. What it waits on, and what its story waits on, belongs to the same line.
- A section that names no log entry counts for nothing, and the script says so.
- Each place of the order shows its line, such as `first: Paying works from start to finish`.
- With fewer places of it in line than builder places free, the script names the tickets of it to make ready: those with no go, a Question or a To Refine, five at most. `--free` prints the same.
- A line that names nothing filed is named, since its first tickets are missing.

## Around The Line

- Finished work that waits to land stands above the line under Lands First, each branch with its tickets ([Ready Work Gate](ready-work-gate.md#what-waits)).
- Work with its go that waits on something stands under the line under Held Back, with the number of its tickets, what it waits on and the open tickets there.
- A landed ticket with an open ticket that names it under `rework` stands last, under Came Back After It Was Done, with each of those tickets ([An Ask That Comes Back](../../standards/tickets-workflow/an-ask-that-comes-back.md)).
- A place in the line whose ticket was asked for on two days or more says so, such as `asked on 3 days`.

## The Time It Takes

- The line stands within seconds, whatever the number of branches and tickets, since the gate reads the same line at each start of a builder.
- The tickets of all branches are read together, in a few calls to git. Branches share most of their pages, and each version of a page is read once.
- A reading longer than three seconds says how many branches it reads, so nobody takes it for a script that hangs.

## The Order

- `priority: now` with the director's log entry, or with `main is red`.
- What the director put first, by its lines.
- A story with a finished ticket.
- The priority, medium where none is given.
- A story with a bug, before the rest.
- What the most stories wait on.
- What the director asked for on the most days, by the log entries under Source. Two entries of one day count once, a ticket with no entry counts as asked once, and an entry named anywhere else on the page counts for nothing.
- The oldest go, by the log entry in the `go` field.
- A `now` that names no log entry counts as none, and the line says so.
- A ticket that is not small and does not say why keeps its place, marked `cut it first`.

## The Check

- Three tickets come in the order of their go, the newest last.
- A `now` with its entry comes first, then high, no priority and low. A bare `now` changes nothing and is named.
- Without the order, a begun story and a high priority come first. With two lines under First, the work of the first line comes before both, then that of the second, a story by its epic too, and a red trunk still comes before all.
- A ticket of low priority that a line's ticket waits on comes first with it, and so does a story its story waits on.
- An order with no log entry changes nothing and is named.
- With one of three open tickets ready and two places free, the two others are named to make ready. With two ready, none is.
- On the flow a line that names an ask reaches each part under it.
- A bug comes before a feature with the same go, and a story another one waits on before one nobody waits on.
- Of two tickets of one priority, the one asked for on three days comes before the older one asked for once, and after one of high priority.
- Two entries of one day change nothing, and neither does an entry named under Context.
- A story counts the days of the ticket asked for most.
- A landed ticket is listed apart with its two open reworks, and is gone from the list once they are done.
- A story with two tickets stands once, by the better priority, and names both.
- A ticket at a builder, finished, aside, with no go or with a question is left out.
- A story comes free once its blocker is finished on the trunk, also where a rework of the blocker is open. A blocker finished on its branch alone still holds the story.
- A story that has begun comes before a new one of high priority, and after a red trunk.
- A large ticket keeps its first place and is marked to be cut.
- A story held back is named with its two tickets, the story it waits on and the open ticket there.
- A ticket without a go filed into the story waited on changes nothing, and a story with nothing finished yet still holds.
- A story and a ticket outside a story each wait on one ticket, and come free once that one is finished, with the rest of its story open.
- A ticket finished on a branch stands above the line with its branch.
- A ticket with a commit on a branch is marked with it, and no other ticket is.
- A feature and a bug with a `docs` commit alone are not marked, and a spike with one is.
- A `feat` commit marks its ticket until the trunk holds a commit with the same subject.
- A ticket that landed or was archived before Done parts held a Proof is out of the line, and what waits on it comes free.
- An empty line says that nothing waits.
- With `builders` at 3, one ticket at a builder and three ready ones, `--free` prints two free places and the first two tickets. With three builders at work, with nothing ready, and with a finished branch that waits, it prints nothing.
- One builder with two tickets takes one place.
- With 80 tickets waiting and 400 branches, each off the trunk at another commit, the line and the gate's answer each come within five seconds. The ten tickets finished on a branch are left out.
- A ticket its branch finished and moved to another folder is left out.
- With a git that answers slowly the script says what it reads, and with a fast one it says nothing.

## Related

- [Flow](flow.md)
- [Ready Work Gate](ready-work-gate.md)
- [Work Tags](work-tags.md)
