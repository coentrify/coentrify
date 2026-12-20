# Greet Check

The base script of a hook that holds the greeting at the top of a command's closing reply, and its spec ([Greet](../../onboarding.md#greet)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## Parts

- The Base Script - where a project wires it
- Where It Runs - at the end of a turn
- What It Does - the command, the banner and the refusal
- The Check - the cases

## The Base Script

- `tools/scripts/greet-check.mjs` in the installed package is the hook for Claude Code. The onboarding wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/greet-check.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `greet-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one.
- The hook reads the turn's prompt, the message the director wrote that started the turn, in the transcript the app names, past tool results, hook feedback, system reminders and messages of other sessions.
- A turn that a task's notification or another session's message started, after the previous turn's last reply, has no prompt and passes, so the greeting is asked once, of the command's own turn.
- The hook reads the closing reply, `last_assistant_message` in the JSON the app hands it, or else the last reply in the transcript.

## What It Does

- The commands are read from the commands page at run time, so a new command is matched with no change to the hook.
- A command of more than one word, such as `coentrify update`, is matched as a whole phrase anywhere in the prompt, case aside, backticks allowed, with no letter, digit or hyphen joined to either end.
- The bare `coentrify` is matched only as a line of its own, since a sentence names the tool by that word.
- A reply holds the greeting when it holds the banner's last line, which the full banner of a first setup shares.
- The banner is read from the fenced block under the entry point's greeting line, or else from Greet in the onboarding page, so the hook follows a change of the banner.
- A greeting block is a fenced block whose first line is the banner's first line, case aside, or that holds the banner's last line.
- On any turn, a reply holds at most one greeting block, as its first fenced block, exactly as a banner of Greet, the plain one or the full one of a first setup. A reply that breaks it is refused, and the reason names what broke, the greeting line and Greet, and the fix: the greeting block opens the reply once, exactly as the banner, with no other block before it.
- A reply without the greeting is refused once, and the reason names the entry point's greeting line and Greet, and holds the banner, fenced, to show as it is.
- A turn a stop hook already refused passes, and so does every other turn, silently.
- A command matched by intent alone, and a follow-up turn inside a command, cannot be told by code, and stay the session's judgment.

## The Check

- The commands read from the commands page are its seven commands.
- A prompt that ends in "then, coentrify update" is refused, and so is a command in backticks inside a sentence.
- "coentrify updates", "the coentrify-update script" and "file it with coentrify" pass, and a line of `coentrify` alone is matched.
- A closing reply without the banner is refused with the banner from the entry point, and from Greet where the entry point holds none.
- A reply with the plain banner, a reply with the full banner, a turn already refused and a prompt with no command pass with exit 0 and no output.
- A reply that opens with a misspelled greeting block before the banner, a reply with the banner twice, and a reply with another block before the banner are each refused, and so is a misspelled greeting on a turn that names no command.
- The banner once at the top, the full banner, and a block holding a command line pass.
- The prompt is read past tool results, hook feedback, system reminders and messages of other sessions.
- The banner in Greet holds no run of two or more spaces and no line past 50 columns.
- After a command's turn ends, a turn that a task's notification or another session's message starts passes without the greeting, and a turn the director starts with a command is judged.
