# A Script Refuses An Option It Does Not Know

A script that changes something refuses every option and every stray word it does not read, before it changes anything.

## Why

An option that is ignored is taken for one that holds. A merge called with the flag of another command, meant as a try, lands the branch, and nobody hears that the flag did nothing.

## How To Apply

- The script reads all its arguments first, and refuses with the word it does not know and its usage line. Nothing is written by then.
- Where one script holds several commands, each reads the options of its own alone. An option of another command is refused with the name of that command.
- An option that takes a value refuses without one.
- In Node, `parseArgs` of `node:util` refuses an unknown option by itself, as long as `strict` stays on.
- A name the script is given, such as a ticket, a branch or a folder, is looked up before anything is changed. The form of a name alone proves nothing.
- A script with a way to try it out says in its last line that nothing was changed.

## The Check

- One case per script that changes something calls it with an option nobody knows, beside arguments that are right otherwise. The script ends with an error, and everything is as it was.

## Related

- [A Script Converges When Rerun](a-script-converges-when-rerun.md)
- [Parse At The Boundary](../code/parse-at-the-boundary.md)
- [Gate Commits On Exit Codes](../commits/gate-commits-on-exit-codes.md)
