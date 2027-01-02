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

## The Plan

- The plan is `plan.md` in the development docs ([The Plan Page](../../standards/behavior/the-plan-page.md)). The parts are the numbered lines under What Goes Now, each a name up to its colon and the ids it needs: tickets, stories, epics, or an ask on the flow. Two ids of one prefix joined by `to`, linked or bare, such as `[FEAT-10](/tickets/FEAT-10) to [FEAT-20](/tickets/FEAT-20)`, name every id from the first to the last. Two prefixes, or an end below its start, are no span.
- A ticket belongs to the first part that names it, its story, its epic or an ask above it. What it waits on, and what its story waits on, belongs to the same part.
- With parts written, a ticket that belongs to none is out of the line. The script says how many with their go stand outside the plan and names none, since a name in a list of work reads as an offer. A last part that reads "The rest of the line" puts such tickets back, after every other part.
- Each place in line shows its part, such as `for: Paying works from start to finish`.
- An item under What Does Not Start holds the tickets it names by an id, by their story, their epic or an ask above them, or by their type in code, such as `` `FEAT` ``, apart from those after "apart from". Held tickets are out of the line whatever the parts say, and listed under Does not start with the stop's name. A stop that names no id and no type is held by its reader alone.
- `priority: now` passes the parts, and a stop only where the log entry it names is later than the stop's. A red trunk passes both.
- A log entry is placed by the day that turns at 04:00, as the log is, so 00:30 is later than 23:00 under the same date ([The DEV Day](../../standards/records/the-dev-day.md)).
- An update of coentrify stands before the parts, named or not, as `for: the update of coentrify`: a heal ticket whose `coentrify` field names a version newer than the project's, while `update` is `automatic`, the default. On `review`, and for a version the project has, the ticket is held like any other. A stop holds an update too.
- A ticket at a builder goes on, whatever the plan says since.
- Parts that name no log entry hold nothing, and the script says so. A page without the two headings, such as an older list of what is built, holds nothing either.
- With fewer tickets of the plan in line than builder places free, the script names those to make ready: with no go, a Question or a To Refine, five at most. `--free` prints the same.
- With places free and nothing of the plan in line or to make ready, the script says that nothing of the plan is ready, and names no other ticket.
- Whatever a project builds to name work to start takes its tickets from this script, such as the hook at a turn's end or a check at a session's start.
- A part that names nothing filed is named, and so is a plan with nothing left open.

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
- The update of coentrify, on `update: automatic`.
- The parts of the plan, in their order.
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
- Without a plan, a begun story and a high priority come first. With two parts, the line holds the work of the first and then of the second alone, a story by its epic too, after a red trunk, and counts what is outside. With "The rest of the line" as a third part, the others follow.
- With a part that names `[FEAT-10](/tickets/FEAT-10) to [FEAT-12](/tickets/FEAT-12)`, the line names FEAT-10, FEAT-11 and FEAT-12 in order, the gate lets FEAT-11 start and refuses FEAT-9 and FEAT-13, and two prefixes or an end below its start name only their two ends.
- A ticket of low priority that a part's ticket waits on stands with it, and so does a story its story waits on.
- Parts with no log entry change nothing and are named, and an older list under the same file name changes nothing.
- With one of three open tickets ready and two places free, the two others are named to make ready. With two ready, none is. With every part done, the script asks for the next ones.
- With the plan's one ticket at a builder and two others with their go, neither the line nor `--free` names the two, and both say that nothing of the plan is ready.
- A stop on `FEAT` and an epic holds both out of the line although the parts name them, leaves in the ticket after "apart from", and holds with no parts written.
- A `now` from a minute before the stop stays out, and one from a minute after it comes in, as does a red trunk.
- A `now` from 00:30 is later than a stop from 23:00 under the same date, and one from 16:55 is no later than a stop from 00:10. A go from 00:30 stands after one from 23:00.
- With the project at 0.12.9, a heal ticket with `coentrify: 0.13.0` comes first beside a plan that leaves it out, with `update` left out or on `automatic`. On `review`, for a project at 0.13.0 or past it, and on a feature, the field changes nothing. A stop on `HEAL` holds it.
- On the flow a part that names an ask reaches each ticket under it, and so does a stop.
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
