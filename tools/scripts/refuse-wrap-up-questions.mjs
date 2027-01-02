#!/usr/bin/env node
// Refuse Wrap-Up Questions: keeps the end of a turn free of answer buttons, as a Claude Code PreToolUse hook on
// the app's wrap-up call (Free Text Replies, No Buttons).
//
// usage: refuse-wrap-up-questions.mjs, with the hook's JSON on standard input
//
// It reads the call's input alone. A call with a question, a non-empty ask, or answer options, a non-empty
// actions list, refuses with exit 2, and the reason tells the agent to send the recap alone and ask in prose in
// the closing message. Every other call passes silently, the recap alone included.
import { readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { hookInput } from './as-hook.mjs';
import { Exit } from './exit.mjs';

// The wrap-up call as each app names it: Claude Code's, and the desktop app's Code tab's.
export const MATCHER = 'WrapUp|mcp__ccd_turn__wrap_up';

const SOURCE = 'node_modules/coentrify/src/standards/behavior/free-text-replies-no-buttons.md';

// Whether a wrap-up call carries a question or answer options.
export function asks(input) {
  const question = typeof input?.ask === 'string' && input.ask.trim() !== '';
  const options = Array.isArray(input?.actions) && input.actions.length > 0;
  return question || options;
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(hookInput() || '{}');
  if (asks(payload.tool_input)) {
    console.error(
      `Refused: the wrap-up carries a question or answer buttons, and the director answers in free text (Free Text Replies, No Buttons, ${SOURCE}). Send the recap alone, with no ask and no actions, then ask in prose in the closing message, or take the call on judgment where it has no conflict.`,
    );
    throw new Exit(2);
  }
}
