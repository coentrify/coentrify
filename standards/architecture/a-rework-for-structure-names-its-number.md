# A Rework For Structure Names Its Number

A rework that is there for a better structure, such as moving the rules of a product out of tangled scripts into modules, names the number it improves before its first step, and measures it at every step.

## Why

Every step passes by its own tests, its lines and its time, and the code is as tied up as before. Two systems moved into modules can leave half of the files in one circle in which each needs the others, and nobody knows until somebody counts.

## The Number

- The number says what the rework is for, so a step that leaves it where it was has missed, however clean its code is.
- For code that is tied together: the size of the largest circle of files that each need the others (a strongly connected component), read off the imports.
- For layers that leak: the pairs of folders that use each other both ways, or the imports that point the wrong way.
- For a file everything rests on: how many files need it.
- Lines moved, files made and tests passed are no such number, since each can grow while the structure stays.

## How To Apply

- The number is counted before the first step, by a script or a tool of the stack, and stands in the rework's Why with its count and the count that ends the rework.
- The steps are picked by the number. The first one takes the tie whose cut makes the circle smallest, which is seldom the easiest file to move.
- Each step counts again, and its Done part gives the count before and after.
- A step may leave the number where it was only where the step it prepares is named. The two are commits of one ticket, since the first gives nothing by itself ([A Ticket Has A Size: Where A Split Stops](../tickets-workflow/a-ticket-has-a-size-where-a-split-stops.md)).
- Two steps in a row that move nothing stop the rework: the cut is in the wrong place, and the director hears so with the counts.
- Today's count is a limit in the project's checks that only goes down, so a feature built meanwhile ties nothing back.

## Related

- [Systems Stand Apart From What Shows Them](systems-stand-apart-from-what-shows-them.md)
- [Test Design: A Reworked Suite Gets Smaller](../tests/test-design-a-reworked-suite-gets-smaller.md)
- [Consolidation Is A Phase Of Its Own](../behavior/consolidation-is-a-phase-of-its-own.md)
- [A Rewrite Is Compared With The Old Code](../tests/a-rewrite-is-compared-with-the-old-code.md)
- [Separation Before Layer Standards](separation-before-layer-standards.md)
- [A Measured Number Is Vetted](../reporting/a-measured-number-is-vetted.md)
