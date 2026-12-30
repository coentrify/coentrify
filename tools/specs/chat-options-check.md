# Chat Options Check

The base script of a hook that keeps a ticket's options out of the chat, and its spec ([The Conductor](../../standards/tickets-workflow/the-conductor.md#what-it-says)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/chat-options-check.mjs` in the installed package is the hook for Claude Code. A project in the tickets workflow wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/chat-options-check.mjs`, beside the Push Check. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `chat-options-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one.
- The hook reads the reply that ends the turn, `last_assistant_message` in the JSON the app hands it, or else the last reply in the transcript the JSON names.
- No hook holds a reply back before it is shown, so the refusal comes once the reply has reached the screen. The refusal makes the agent send the pointer, and puts the rule back in front of it for the replies after.

## What It Does

- The hook refuses the end of a turn once when the reply lays out options: a first option's label followed by a second's, outside code blocks and code spans.
- A label is a letter in brackets, `(a)`, a letter and a closing bracket, `a)`, a letter and a point opening a line, `a.`, bold or in a list item included, or `Option A` and `Option 1`.
- The refusal names The Conductor and the fix: write the options into the ticket's Question where it lacks them, then answer with one line that names the ticket's story by its id and title, and the ticket by its id.
- A turn that goes on because a stop hook refused it is let through, so the pointer always gets out.
- With `talk` on `questions` the chat asks a creative choice in full, and the hook stands aside ([How The Director Talks](../../standards/behavior/how-the-director-talks.md)).
- The transcript is read from its end, and only as far back as the last reply, so its length never stops the hook.
- A hook that breaks down lets the turn end, and tells the user in one line.

## The Check

- Options in a list, in bold labels, in brackets, opening a line with a point, named as Option A and Option B or Option 1 and Option 2, and inline in one line each refuse, naming The Conductor and the fix.
- A pointer to a ticket, a first option alone, a second option before a first, a numbered list of events, options inside code and calls such as `f(a)` pass.
- A turn a stop hook already refused passes, and so does a reply with options with `talk` on `questions`.
- Without `last_assistant_message`, the hook reads the last reply in the transcript, and refuses its options the same way.
- A refusable turn at the end of a transcript of 540 MB refuses.
- A transcript that cannot be read passes, with a line to the user that names the crash.
