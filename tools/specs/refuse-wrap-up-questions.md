# Refuse Wrap-Up Questions

A spec for a hook that keeps the end of a turn free of answer buttons ([Free Text Replies, No Buttons](../../standards/behavior/free-text-replies-no-buttons.md)). Each app ends a turn its own way, so the base script serves Claude Code, and another app gets its hook from this spec.

## The Base Script

- `tools/scripts/refuse-wrap-up-questions.mjs` in the installed package is the hook for Claude Code. A project wires it in `.claude/settings.json` as a `PreToolUse` hook on the matcher `WrapUp|mcp__ccd_turn__wrap_up`, which takes the wrap-up call of Claude Code and of the desktop app's Code tab, that runs `node node_modules/coentrify/src/tools/scripts/refuse-wrap-up-questions.mjs`. A refusal exits 2 with its reason. An update brings every change to the hook.
- Another app builds the hook from this spec, and a project that needs a hook of its own marks `refuse-wrap-up-questions` as `customized` under `checks` in `coentrify.json` and runs its own. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- Before the call an app makes to end a turn with a recap, where the app has such a call.
- An app without a call to end a turn with a recap needs no hook: the standard alone holds there.
- A hook on an app's tool names the tool as each app calls it, since a matcher that takes no tool the app has never runs and reports nothing.

## What It Does

- The hook refuses a call that carries a question for the director or answer options to click.
- The hook passes every other call, the recap alone included.
- The refusal tells the agent to drop the question and the options, send the recap, and ask in prose in the closing message.
- The hook reads the call and nothing else: no network, no state, and no change to the call.

## The Check

- A call with a recap alone passes.
- A call with a question refuses.
- A call with answer options refuses.
- A call with an empty question or an empty list of options passes.
- The matcher takes `WrapUp` and `mcp__ccd_turn__wrap_up`, and none of `Write`, `Bash` and `mcp__ccd_turn__wrap_up_later`.
- The matcher this spec names and the one coentrify's own settings wire are the base script's.
