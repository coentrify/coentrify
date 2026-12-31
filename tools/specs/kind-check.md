# Kind Check

The base script of a hook that refuses the go of a ticket whose kind of thing has nothing accepted to follow, and its spec ([Take It Apart Down To The Base](../../standards/behavior/take-it-apart-down-to-the-base.md)).

## Parts

- The Base Script - where a project runs it
- The Fields - how a kind is named
- What It Does - what refuses
- The Check - the cases

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/kind-check.mjs` runs as a step of the pre-commit hook, in a project on the tickets workflow. An update brings every change to the script.
- `kind-check.mjs --list` prints each kind the docs know with its accepted example, the ticket that makes its system, or that it has neither, and the open tickets that ask for one.
- A project that needs a check of its own marks `kind-check` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## The Fields

- A ticket's `kind` names what the ticket makes, such as `kind: dial`, several with commas, or `none` where it makes nothing new.
- A ticket that makes the system of a kind says `system: dial`.
- A kind's page in the docs, outside the development docs, says `kind: dial` and `example:` with a link to the accepted one.

## What It Does

- The check reads the tickets a commit gives their go. A ticket that had its go in the last commit is left alone, so a project is asked at its next go and never for its past.
- On the flow a new ticket under another one is asked as it is filed, since the go stands above it, and the ticket that makes the kind's system can stand under it.
- Each kind of the ticket needs an accepted example that is there, or a ticket under the ticket's own Depends On that makes the kind's system.
- A second open ticket for the system of one kind refuses at its go, unless one of the two waits on the other, so the steps of one system pass ([One Line Per Kind](../../standards/tickets-workflow/one-line-per-kind.md)).
- An archived system ticket does not count: its work is over, and the kind's page has to show the example it led to.
- A feature tagged `screen` refuses while it links no page that says how the screen works ([Adding To A Thing: A Screen](../../standards/tickets-workflow/making-and-using-are-separate-tickets-adding-to-a-thing.md#a-screen)). A knowledge page of the docs counts, linked anywhere but under Source. A page of the development docs, the records or the workspace docs does not.
- Such a ticket passes while it waits on an open ticket tagged `screen` that ends in a decided page, which works the screen out: a docs ticket, a spike, or a game's design ticket, `GAME` or `LORE`. A ticket with a `system` passes too.
- A design ticket tagged `screen` is never asked for the page, since it writes that page.
- The check cannot tell whether the linked page is the screen's own. The review reads that.
- A feature or a game ticket with no `kind` and no `system` refuses. A ticket of another type is asked only for the kinds it names.
- The check cannot tell whether somebody accepted the example. The kind's page gets its `example` once the director's yes or a verdict under veto stands.

## The Check

- A clock of the kind dial refuses while no page and no ticket knows dials, and the refusal names both ways on.
- An accepted example lets the clock pass. A page with no example or a dead link does not.
- A ticket with `system: dial` lets the clock pass from under Depends On, and neither from another section nor for another kind.
- An archived system ticket with no example refuses.
- Of two kinds, only the one that lacks its example is named.
- A feature with no kind refuses, and `none`, a system ticket, a bug with no kind and a ticket with no go pass.
- A ticket that had its go before passes, also once it is moved.
- An archived ticket and a project on another workflow pass.
- A row for a settings screen refuses with no page linked, and with a link to a log entry, a missing page or another ticket alone. The refusal names both ways on.
- The row passes with the page linked from the wiki's root, by a relative path, by its folder or at a heading, and while it waits on a docs ticket, a spike, a game or a lore ticket tagged `screen`. Waiting on another row changes nothing.
- A bug on a screen, a docs ticket, a game ticket and a ticket tagged `component` alone pass.
- A second ticket for the system of dials refuses and names the first. A third step that waits on the second, which waits on the first, passes.
- The list names the open tickets that ask for a kind, and no archived one.
- The list names the example, the ticket or what is missing for each kind.
