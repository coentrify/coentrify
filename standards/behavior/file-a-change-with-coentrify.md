# File A Change With Coentrify

A project that is a contributor files a harness change with coentrify, where the change holds beyond the project.

## Why

What one project learns reaches every project. Only the source sees whether a second project met the same thing, so a project that waits for a second case waits forever.

## How To Apply

- An issue is a signal: what one project saw, filed at once with its one case, while the work goes on. The source weighs whether it becomes a rule, and whether that takes a second case.
- A project files only when its `coentrify.json` says `contributor: true`. Any project can be a contributor, and the setting is the director's standing go to file at the source.
- `filing` in `coentrify.json` says who files. With `review`, the default, the director looks at the issue first, and that look is the go for it. With `automatic`, whoever wrote the lesson files the issue on its own, or the subagent that `healing` starts, since the setting is the director's standing yes to a public issue, and the decisions link the message that gave it ([Always Make No Mistakes](always-make-no-mistakes-a-rule-or-a-check.md#a-rule-or-a-check)).
- A change is filed as an issue at the source that `coentrify.json` names. Creating the issue is the filing, so the agent creates it there itself once the go is in, without asking again.
- Filing needs no clone of the source and no rights on it, only an issue opened there.
- A session whose tools cannot create the issue shows the director a prefilled link to a new one, which files it in one click. `node node_modules/coentrify/src/tools/scripts/issue-link.mjs <draft>` prints the link from the draft's title and body.
- The link appears in the chat, copied whole from what the script printed right before the reply, one link per print. The link never stands only in a tool's output or a file, and is never typed out or pieced together.
- A draft stays in the repository until the issue is filed: under `### Issue For Coentrify` in the Done part of the ticket carrying its change, or in a file beside the simple workflow's lists, linked from the inbox.
- A draft opens with its state, `Waits for the director's look`, `Filed` with its link, `Dropped` or `Not filed`, which a hygiene check holds, then a `Title:` line, Trigger, Proposal and Check. The decisions link the draft while it waits, so a claim without a draft fails the link check.
- A change to a module with a source of its own is filed with coentrify only when it is generic, as an addition of the module or the standard that coentrify lacks.
- An issue holds one point, so issues close one by one.
- Before filing, the open issues and the installed standards are both searched for the point. Both answers are read before the issue is created, in a command of its own, which the Commit Gate holds ([Commit Gate](../../tools/specs/commit-gate.md#an-issue-at-the-source)).
- An issue on a rule that a page holds already names the page and says what the page misses.
- An issue quotes a standard from the installed package, never from the project's customized copy, and says which of the standards it names the project has customized. One that rests on an exception of the project's own first asks whether that exception is still needed ([An Exception Has An End](an-exception-has-an-end.md)).
- A point that adds to a filed issue gets a new issue of its own, which links the filed one.
- A point filed already in full gets no new issue. A comment on the filed one says that it was met again, and how, which is the second case the source looks for.
- A trigger is a mistake that got through and that another project could make too, and one time is enough. The issue says how often it was seen. A rule a project keeps for itself is no trigger on its own.
- A pattern found by research is a trigger as well, once it held on a few and coentrify has nothing on it, a module for a new framework included ([Research What No Standard Covers](research-what-no-standard-covers.md)).
- A mistake that coentrify's own text or steps cause is always filed, since every project goes through that step.
- The test: would another project, following the same steps, meet the mistake too?
- An issue states the trigger, the proposal and the check: what happened, the rule to add, change or loosen and the standards it touches, and whether code could catch it instead, and which.
- A proposal rests only on fields, files, headings and commands that coentrify's own templates and scripts hold. Where it needs one that only the project has, the issue says so and proposes that one as well, since the source otherwise leaves that half out and the fix comes back half done.
- Before the filing, each name the proposal puts in backticks is searched in the installed package, with `grep -rlF "<name>" node_modules/coentrify/src`. A name with no hit is the project's own.
- The source is public, and it expects issues from the projects that use it. An issue tells nothing of its project's content for that reason: its story, its world, its characters, its mechanics and its names stay out.
- An issue states the strategy or the gap in the abstract, the trigger included, and an example in it is made up for the filing.
- Before a draft is saved, the agent reads it as one who knows the project would: that reader finds nothing to recognize the project by.

## Related

- [Standards Maintenance](standards-maintenance.md)
- [Always Make No Mistakes](always-make-no-mistakes.md)
