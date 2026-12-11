# Repeat Runs

A spec for the script that runs the stories and cases a branch adds or changes several times in a row before it lands, so a case that reads frames, waits or the clock shows its race on the branch ([Building A Ticket](../../standards/tickets-workflow/building-a-ticket.md#definition-of-done)). Each project runs its suites its own way, so a project builds the script from this spec in its own stack.

## Where It Runs

- A builder runs it before the commit of a ticket that adds or changes a story or a case that reads frames, waits or the clock.
- The script takes the stories and the case files the branch adds or changes against its merge base with main, or the paths it is given.

## What It Does

- The script runs the taken files a number of times in a row, five by default and the number the project's testing doc names where it names one, one run after another through the project's quiet runner ([Quiet Runner](quiet-runner.md)).
- The runs stand at the machine's own load, never in parallel and never beside a load the script makes ([Main Stays Green, Work Stays Clean](../../standards/commits/main-stays-green-work-stays-clean.md)).
- The script stops on the first failing run, names the run's number, the case and its error, and exits with an error.
- A failure's message names Building A Ticket and the fix: the case waits on the state it checks, never on time, a frame or another case's leftovers.

## The Check

- A story whose wait is cut short, so it races, fails within its runs, naming the run and the case.
- A branch that changes no story and no case runs nothing and passes.
- The same story with its wait on the state it checks passes every run.
