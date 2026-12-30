# Greet Check

The base script of a hook that holds the greeting to one closing reply per new coentrify version, and its spec ([Greet](../../onboarding.md#greet)). The greeting means that coentrify did something, a new version reaching the project. Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## Parts

- The Base Script - where a project wires it
- Where It Runs - at the end of a turn
- What It Does - the greeted version, the refusals and the banner
- The Check - the cases

## The Base Script

- `tools/scripts/greet-check.mjs` in the installed package is the hook for Claude Code. The onboarding wires it in `.claude/settings.json` as a `Stop` hook that runs `node node_modules/coentrify/src/tools/scripts/greet-check.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `greet-check` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- At the end of a turn, as a stop hook, where the app has one.
- The hook reads the closing reply, `last_assistant_message` in the JSON the app hands it, or else the last reply in the transcript.
- The hook reads no prompt, since the version alone says whether coentrify did something.

## What It Does

- The version greeted last stands in `coentrify-greeted` in the git common dir, shared by every worktree. The version is new where `coentrify.json` names another one.
- With no record, the hook records the version and asks nothing, so a first setup shows its full banner and adopting the check asks no greeting.
- In the main checkout, a closing reply that lacks the greeting on a new version is refused once, and the reason holds the banner, fenced, to show as it is.
- A reply that shows the greeting on a new version records the version, also on a turn that goes on after a stop hook's refusal.
- In any checkout, a reply that shows the greeting on a version greeted already is refused.
- A worktree is never asked the greeting.
- A reply holds the greeting when it holds the banner's last line, which the full banner of a first setup shares.
- A greeting block is a fenced block whose first line is the banner's first line, case aside, or that holds the banner's last line.
- On any turn, a reply holds at most one greeting block, as its first fenced block, exactly as a banner of Greet, the plain one or the full one of a first setup. A reply that breaks it is refused, and the reason names what broke and the fix.
- Each refusal names the greeting line and Greet, and the fix: the greeting shows once per new version, at the top of the first closing reply in the main checkout, exactly as the banner, with no other block before it.
- The banner is read from the fenced block under the entry point's greeting line, or else from Greet in the onboarding page, so the hook follows a change of the banner.
- A turn a stop hook already refused is never refused again.
- The transcript is read from its end, and only as far back as the last reply, so its length never stops the hook.
- A hook that breaks down lets the turn end, and tells the user in one line.

## The Check

- A new version refuses a reply without the greeting, holding the banner from Greet, and records nothing.
- A new version records a reply that shows the greeting.
- A turn a stop hook refused records a greeting it shows, and asks nothing more.
- A version greeted already refuses the greeting, and passes a reply without it silently.
- A worktree is never asked the greeting, and a greeting there on a version greeted already is refused.
- No record asks nothing and keeps the version, and a first setup's full banner passes.
- The banner comes from the entry point where it holds one.
- A reply that opens with a misspelled greeting block before the banner, a reply with the banner twice, a reply with another block before the banner and a misspelled greeting alone are each refused.
- The greeting once at the top, the full banner, and a block holding a command line pass.
- The banner in Greet holds no run of two or more spaces and no line past 50 columns.
- A refusable turn at the end of a transcript of 540 MB refuses.
- A transcript that cannot be read passes, with a line to the user that names the crash.
