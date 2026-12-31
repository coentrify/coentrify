# Test Design: A Run Leaves Nothing Behind

A case makes its folders in the temporary folder alone and removes each one as it ends. A run removes what its cases forgot, and the next run removes what a killed one left. The rest of test design is in [Test Design](test-design.md).

## Why

One forgotten folder costs nothing, and a suite runs a thousand times. Cases that each copy the app fill a disk within days, and a full disk then fails every other test on the machine, with a message that names none of this.

## A Case

- A case that needs files makes them in the temporary folder, under a random name the language gives, never in the home folder, beside the repository or at a fixed path.
- The folder goes as the case ends, passed or failed, so its removal stands in the runner's own hook after each case and never on the case's last line, which a failure skips.
- One helper of the project makes these folders and removes them, so no case has to think of it.

## A Run

- Each suite starts through Clean Run, a base script in the tools. The run gets a temporary folder of its own, which goes with everything in it at the end ([Clean Run](../../tools/specs/clean-run.md)).
- The product under test makes folders too, which no reading of the tests' code would find. The run holds those as well.
- A killed run removes nothing. The next run removes what the killed one left, once the killed run's command has ended too.
- The end of a run names what was left behind. The case that made it is mended in the next change to its file.

## An Agent

- An agent's scratch folder goes once the agent has ended and what its report shows stands in the ticket ([Parallel Agents: Cleanup](../tooling/parallel-agents.md#cleanup)).

## The Check

- A suite that ran twice, once with a failing case, leaves the temporary folder as it was before.
- A run that is killed halfway leaves its folder, and the run after it removes that folder.

## Related

- [Test Design](test-design.md)
- [A Shared Computer Keeps Room](../tooling/a-shared-computer-keeps-room.md)
- [Own Ports, Own Processes](../behavior/own-ports-own-processes.md)
