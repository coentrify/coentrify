# Work Ends With A Look Back: The Signal

A lesson follows a signal, and never a count of the work. The question after a landing is in [Work Ends With A Look Back](work-ends-with-a-look-back.md).

## Why

Ten good answers written down teach nothing, and one "no, that is not it" teaches a lot. Lessons asked for by the amount of work are mostly dropped, and the good ones drown among them.

## The Signals

- The director says "this is it" after several rounds. The best question stands here: what would have brought the work here in three rounds, and not eight? The answer goes into the taste, so the next thing starts closer.
- The director corrects something. The work is fixed, and what let the mistake through is fixed as well ([Always Make No Mistakes](always-make-no-mistakes.md)).
- Something took more tries than usual, which code counts.
- Something slipped through every step, which the one question after a landing brings up.

## Each Piece Of Feedback

- Each piece of the director's feedback is asked in the same turn: what would have caught this before the director saw it?
- Praise is asked too: what made this right, and does the next of its kind get it by rule?
- The answer goes to the place the next agent reads, or reads `none:` with its reason, since a slip that is rare and found quickly earns no rule ([The Cost Of A Rule](always-make-no-mistakes-a-rule-or-a-check.md#the-cost-of-a-rule)).
- What holds beyond the project is filed or waits, the way a lesson does ([Beyond The Project](work-ends-with-a-look-back-beyond-the-project.md)).
- The day's close lists the feedback that led to no rule, each with its reason, read off the lines that say `none:`.

## The Lesson Line

In a project that keeps the request log, the entry of each message ends with its answer, a line for each piece of feedback:

- `Lesson: [the rule](its address)` for a rule, a check, a page or a filing that now holds it.
- `Lesson: none: the reason` where the feedback earns no rule.
- `Lesson: -` where the message holds no feedback, such as a go-ahead or a question.

The Logged Message Check, a base script in the tools, refuses the end of a turn once while the line is missing or says nothing ([Logged Message Check](../../tools/specs/logged-message-check.md)). The check cannot tell feedback from a go-ahead, so a dash on real feedback is the agent's own miss.

## No Signal

- Work that landed with nothing slipping through.
- An answer of the director's to a question, written into the docs as given.
- A round that is still running, since the look back waits for the yes.

## Who Notices

- The Lesson Check, a base script in the tools, asks once after a landing. Pages of the docs alone bring the question only after more failed calls than usual ([Lesson Check](../../tools/specs/lesson-check.md)).
- No script hears a yes or a correction, so the agent looks back on those by itself.

## Related

- [Work Ends With A Look Back: The Lesson](work-ends-with-a-look-back-the-lesson.md)
- [Concepts Come Before The Design: The Pick](concepts-come-before-the-design-the-pick.md)
