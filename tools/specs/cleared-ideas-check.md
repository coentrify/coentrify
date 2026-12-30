# Cleared Ideas Check

The base script that holds each idea a commit takes off the dump to a row that says where the idea stands now, and its spec ([Processing The Ideas: The Rows](../../standards/tickets-workflow/processing-the-ideas-the-rows.md)).

## Parts

- The Base Script - where a project runs it
- The Rows - which rows are read, and how a row finds its idea and its page
- What Counts As Leaving - which lines need a row
- What It Does - what refuses, and what is printed
- The Check - the cases

## The Base Script

- `node node_modules/coentrify/src/tools/scripts/cleared-ideas-check.mjs` runs as a step of the pre-commit hook. An update brings every change to the script.
- A project that needs a check of its own marks `cleared-ideas-check` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## The Rows

- The rows stand in a table under a heading `Cleared Ideas`, and [Processing The Ideas: The Rows](../../standards/tickets-workflow/processing-the-ideas-the-rows.md#the-table) says what each column holds.
- A row is about an idea when its Part stands in the idea word for word. Capitals, marks and links make no difference, and neither do they in the quoted words.
- The page of a row is found by its path from the docs or from the project's root, by a relative path, or by a ticket's id.

## What Counts As Leaving

- The dump is `docs/ideas/dump.md`, with every page beside it whose name opens with `dump` and every page in a folder `dump`.
- Every line of the dump is an idea, apart from the title, the summary under the title, the headings and a line that holds a link alone.
- A line that moves to another page of the ideas, or only gains a tag or a log entry, has not left.
- A line with a word or two reworded has not left either, at most one word in four.
- Any other line that leaves needs a row. So does a line that is cut down to one of its parts.

## What It Does

- An idea that left with no row refuses with its words, and the refusal shows the table to write once.
- A row refuses whose page does not exist, or does not hold the quoted words, or whose words are fewer than three.
- The records are no place for an idea, since the request log keeps every word that was ever said. The table of rows is none either.
- A row with a log entry under Replaced By refuses where that entry is no newer than the newest one the idea names. The day of the log turns at 04:00.
- An idea that names no log entry has nothing to compare, and its replaced part is listed for the reviewer.
- The words of an idea that no row holds are printed, and refuse nothing, since a part may be missing there. Whether a part is missing stays with the reviewer.
- A row is read at the commit that adds it, and at the commit that takes its idea off the dump. A page may change later.
- The rows may land before the idea leaves, in a commit of their own, and are found on any page of the docs. A table in the standards folder is an example, and is never read.

## The Check

- An idea that leaves with no row refuses with its words and the row to write.
- An idea whose row quotes its page passes, and the check says how many ideas left.
- Quoted words that are not on the page refuse, and so do a page that does not exist and a quote of two words.
- A quote taken from the request log refuses, and so does one that stands only in the ticket's own rows.
- A half that no row holds is printed, and the same half kept as a line of the dump is not.
- A replaced part passes with a newer log entry, and refuses with an older one or the same one. An entry at 00:30 is newer than one at 23:00 on the same page.
- A row that links a ticket by its id is held to the ticket's words.
- A line that moves, gains a tag or has one word mended needs no row. A line cut in half does.
- A line that only loses two words needs a row for them.
- Two short ideas are never taken for each other.
- A heading and the summary of the dump may change freely, and an idea right under the title is no summary.
- An idea that is the text of its own log link counts as one.
- A row on an archived ticket still counts for an idea that leaves, and an old row whose page has changed refuses no other commit, the move of its ticket to the archive included.
- A dump of 2,000 ideas is cleared of 200 within three seconds.
- A commit that adopts a standard with an example table passes, the same table on a ticket refuses, and a row in a standard counts for no idea.
- A commit that touches no idea and no row passes in silence.

## Related

- [Processing The Ideas: Clearing The Dump](../../standards/tickets-workflow/processing-the-ideas-clearing-the-dump.md)
- [Log Append](log-append.md)
