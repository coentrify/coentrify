# An Exception Has An End

An exception stands only as long as its reason does. A customized standard, a customized check, and a rule or a hook of the project's own that works around coentrify are all exceptions.

## Why

An exception is made on the day something breaks. The cause is mended later, somewhere else, and nobody looks at the exception again. The project then works around a problem that is gone, and builds the next workaround on top of the first.

## How To Apply

### When It Is Made

- The line in `standards/decisions.md` names the reason, the case that showed it, and everything the exception brought: the changed wording, the check, the hook, the setting.
- The line links the filing the exception led to, since an update finds the exception by that link ([File A Change With Coentrify](file-a-change-with-coentrify.md)).

### When Its Filing Is Answered

- The plan of `coentrify update` names each line of the decisions whose filing one of the new versions answers, with the answer beside it.
- The agent tries the case that led to the exception once more, without the exception.
- An answer that mends the cause in another way than the project proposed ends the exception all the same.
- Where the case passes, the exception goes with everything it brought, the standard or the check turns `tracked` again where nothing else of the project's is left in it, and the line leaves the decisions.
- Where the case still fails, the exception stays, and a new filing says what the answer misses.
- The update's report names each exception that went and each that stayed, with its reason.

### At The Upkeep

- `node node_modules/coentrify/src/tools/scripts/coentrify-update.mjs --answered` lists the exceptions of today whose filing any version has answered.
- An exception with no filing is held against its reason by hand.

### Before An Exception Is Built On

- A new workaround that exists only because of an exception is a signal. The exception is looked at first.

## Related

- [Standards Maintenance](standards-maintenance.md)
- [Upkeep Has Its Moment](upkeep-has-its-moment.md)
- [Stuck Means An Earlier Step](stuck-means-an-earlier-step.md)
