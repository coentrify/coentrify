# One Line Per Kind

Everything the work asks of one kind of thing, such as a maker's emblem, a material or a button, goes into one line, and the kind's reference stands before the first of it is made. Whoever needs one looks there first.

## Why

Three clocks are asked for, and three agents work side by side. Each needs a maker for its dial, so each invents one. The town ends up with three makers that share a name, or three styles of maker nobody chose between.

## The Reference First

- The first ask for a kind that has no reference starts with the reference, and every ask for that kind waits on it.
- The reference is researched and shown like any other round: what real ones are like, which directions fit the product, and which the director picks ([A Round Of Options Is A Ticket](a-round-of-options-is-a-ticket.md)).
- The reference is the kind's page in the docs: its rules, its accepted example, and a list of those that stand.
- The reference settles what is open for the whole kind at once, such as "our makers nod to three real ones". The question each later thing asks is then smaller: which of the makers is this one?

## The Line

- What a thing needs is looked up in the kind's list before anything is made. The Kind Check prints it, `kind-check.mjs --list`, with what stands and what is asked for ([Kind Check](../../tools/specs/kind-check.md)).
- One stands that fits: the thing takes it.
- One is asked for already: the thing waits on that ticket, and adds to it what it needs.
- None fits: a ticket for a new one joins the line, named after what it makes, so the next one who looks finds it.
- The conductor alone files into a line, so two agents never add the same one at the same moment.
- A new one is told which ones stand and wait beside it, and differs from them where the reference asks for a mix.

## Side By Side Or In A Row

- Things that share nothing open are made side by side.
- Until the kind is established the line moves one at a time, since each one still changes the reference ([A Few Before Many](../behavior/a-few-before-many.md#the-many)).
- After that the ones in line are made side by side, or in [A Run Of One Kind](a-run-of-one-kind.md).
- A change to the reference goes before whatever waits in the line.

## Example

Asked: three clocks. Each one asks for a maker, and the project has none.

1. The line of makers opens with its reference. The director picks "small family workshops, each named after a bird".
2. The first maker is made, with its name, and its emblem asks for a metal. Metals have a reference, so brass is taken from the list.
3. The emblem is shown as three options, and one is picked. The first clock goes on.
4. The second clock is offered the maker that stands or a new one, and takes the same. The third asks for a new one, which joins the line.

## The Check

- The Kind Check refuses the go of a ticket whose kind has no accepted example and waits on no ticket for its reference.
- The Kind Check also refuses a second ticket for the reference of one kind, unless one waits on the other.
- No check sees two names for one thing. Two tickets of a kind that read alike are the sign.

## Related

- [Making And Using Are Separate Tickets: One Layer At A Time](making-and-using-are-separate-tickets-one-layer-at-a-time.md)
- [Take It Apart Down To The Base](../behavior/take-it-apart-down-to-the-base.md)
- [Things Of One Kind Are Consistent](../behavior/things-of-one-kind-are-consistent.md)
