# Writing A Ticket

How a ticket's sections are filled. The sections themselves are in [Ticket Template](ticket-template.md).

## Why

A builder can build from the ticket alone.

## Style

- Say each fact once: it stands in the one section that owns it, and no other section restates it. The criteria own what must be true, the Solution owns the how, the Done part shows what was achieved.
- One line per bullet. A point with parts gets a subsection of its own. Nested bullets are allowed but strongly discouraged.
- The summary says what should change, with should, since a ticket is a change. The end state in the present tense belongs to the criteria. The summary keeps its articles and reads cold to a human, never like an agent's footnote.
- Elsewhere articles and filler words go. A concept goes by its name in words, never by a session's or a doc's shorthand.
- A technique of a craft goes by its established term ([Craft Terms](../docs/craft-terms.md)).
- An empty section is the dash in backticks, `` `-` ``, since a bare dash renders as an empty bullet.
- The filer answers each section before the commit, with `` `-` `` where it has nothing to say.
- A ticket holds every section of its type's set from its filing, so a gap never drops it to the refine list without a word.
- A hygiene check fails an open ticket that lacks a section of its type's set and holds no `## Question`, no `## To Refine`, its own or its story's, and no workshop mark. A ticket with its Done part passes.
- The check reads the sections from the list per type that the refine list's readiness reads, so the two never drift, and a ticket filed before a template change is held to the sections of its own time.
- The check's failure names the ticket, the missing sections and the fix: each section added, with `` `-` `` where it has nothing to say, or a `## Question` where the ticket cannot be made ready yet.
- The commit hook refuses a commit that adds or edits an open ticket with a section left a bare dash, naming the file, each such section, this standard and the fix: an answer, or `` `-` `` where the section has nothing to say.
- A ticket with its Done part, one held by a `## Question`, a `## To Refine` or a workshop mark, and an archived ticket pass the commit hook.
- The summary, Why, Current Situation, Acceptance Criteria and Source always hold a real answer.
- History stays behind the Source link.
- A fact copied from an older ticket or a page links it, so the builder can look whether it still holds.
- Every check runs on every ticket. An answer is never skipped because the tickets before it had the same one.
- Past about 300 words before Done a ticket counts as long, headings and the dash of an empty section not counted, and the agent grooming it ([Agent Roles](agent-roles.md)) trims it unless the length is necessary. A ticket kept long carries `long: true`, which a hygiene check requires. A long ticket never loses an important point, and never splits for its length alone, only where it answers two questions ([A Deciding Ticket Answers One Question](a-deciding-ticket-answers-one-question.md)).
- The check's failure names this standard, and says to trim the fluff, the repetition and the fuzzy wording, to mark the ticket `long: true` where every point is needed, and never to cut a point, its meaning or its intent ([Prose Style](../behavior/prose-style.md#length)).
- A small ticket is always better ([Small Tickets Run As A Relay](small-tickets-run-as-a-relay.md)): it is built better, is easy to place, waits on less, is fast to build and easy to accept.
- The Current Situation is written first. A ticket asking for something built already shows it in the Current Situation and never reaches the plan.
- Left Out holds decisions only. Something built already or decided elsewhere is refined away. An unsure split is a Question.
- A ticket is functional. Tests, specs, docs and code are the Definition of Done and the builder's.
- A ticket describes the work. The product is described in its feature docs, which a feature ticket updates. A part not built yet carries a `(Not Yet Implemented)` mark with its ticket's link. A hygiene check flags a mark without a ticket or with an archived one, the cue to update the doc.

## Acceptance Criteria

What must be observably true, from the user's side, for the work to count as done.

- Each criterion can be tried before the build, and fails there ([The Test Comes Before The Work](../behavior/the-test-comes-before-the-work.md)).
- Where a ticket makes something new for the user, one criterion at least fails for a generic answer ([The Ask Is Worked Out First](../behavior/the-ask-is-worked-out-first.md)).
- One check per bullet, never compound: "glows while, and stops once" is two criteria.
- A spec line: the moment, then what you see, "when you open the settings, the volume shows its last value".
- A criterion states the rule for every case it covers, never one case alone.
- A rule in a criterion holds for everything of its kind, and a failure that may simply stand gets no rule ([A Rule Holds For All Of Its Kind](../behavior/a-rule-holds-for-all-of-its-kind.md)).
- No test kind, spec id or doc in a criterion. Where a test is the work itself, such as a debt ticket on a suite, the criterion names the one thing the test holds, and never a flow through several ([Test Design: The Pyramid](../tests/test-design-the-pyramid.md#the-whole-takes-its-parts-as-working)).
- No vague word ("properly", "where needed", "nice") without a measure.
- A number an agent set, such as a time, a size or a count, says in its criterion what breaks when it is missed: "the suite ends within five minutes, where the runner stops it". Where nothing breaks, the criterion names what the number is for in place of the number.
- The brief and any message to the director name such a number as the agent's own. A result that does what the number was for lands, and the rest is a ticket of its own or nothing.
- A criterion that needs a measurement names one that settles in a single run. A measure not yet proven gets a spike first.
- At least one criterion shows the change against today.
- Every fact in the Current Situation and every ask in the Source has its criterion.
- An answer of the director's that holds several remarks gives one criterion for each, with the words of the remark quoted beside it. What the director turned down is a remark too, and its criterion says what must not come back.
- A bug: the reproduce steps now give the Expected.
- A bug's criteria state the need the symptom breaks, never only the symptom's opposite, which a fix can meet by breaking the part another way.
- A fix's criteria name each part beside the changed one that must stay whole.
- Debt: the state that shows the debt is gone.
- A spike: the questions it must answer, one per bullet.

## The Done Part

The Done part's own page is [The Done Part](the-done-part.md).

## Related

- [Work Tracking](work-tracking.md)
- [Things Of One Kind Are Consistent](../behavior/things-of-one-kind-are-consistent.md)
- [Don't Introduce Tech Debt](../behavior/dont-introduce-tech-debt.md)
