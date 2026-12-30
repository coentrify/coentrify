# Processing The Ideas: The Rows

An idea leaves the dump part by part, and each part leaves with a row that quotes the page holding it now. How a topic is cleared is in [Clearing The Dump](processing-the-ideas-clearing-the-dump.md).

## Why

A search finds the subject of an idea on a page, and never shows that the page holds each part of the sentence. An idea that leaves on its subject alone takes along the part nobody looked for.

## The Table

The rows stand in a table under `### Cleared Ideas` in the Done part of the ticket that clears the topic, one row for each part of an idea.

```
### Cleared Ideas

| Part | Page | Words On The Page | Replaced By |
| --- | --- | --- | --- |
| a guest can check out | [Checkout](/shop/checkout) | A guest checks out without an account | - |
| gift cards come by post | [Gift Cards](/shop/gift-cards) | A gift card arrives by mail | [14:05](/records/log/2026-10-25#1405) |
```

- Part holds words of the idea as they stood in the dump, so the row finds its idea.
- Page links the page that holds the part: the doc of its topic, the ticket that carries an ask, the page with the reason of a no, or the dump itself for a part that stays in clearer words.
- Words On The Page are copied from that page, three words or more, since one word shows the subject alone.
- Replaced By links the log entry with the newer words, for a part that was replaced. Page and Words On The Page may then stay empty.

## What Leaves

- A part with no such words on a page stays in the dump as a line of its own.
- A part that a page answers differently leaves only with a link to the log entry that replaced it, newer than the newest entry the idea comes from.
- The request log is no place for an idea, since the log keeps every word that was ever said.

## The Check

- The Cleared Ideas Check, a base script in the tools, refuses an idea that leaves with no row, a row whose page does not hold the quoted words, and a replacement no newer than the idea ([Cleared Ideas Check](../../tools/specs/cleared-ideas-check.md)).
- The check prints the words of an idea that no row holds. Whoever clears the topic reads those once more, since a part may be missing there.

## Example

A shop's dump says "a guest can check out, and the cart is kept for a week". The checkout page holds the guest and says nothing of the week. The guest leaves the dump, and the week stays in it.

## Related

- [Processing The Ideas: Clearing The Dump](processing-the-ideas-clearing-the-dump.md)
- [The Done Part](the-done-part.md)
