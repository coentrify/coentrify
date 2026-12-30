#!/usr/bin/env node
// The Chat Options Check: keeps a ticket's options out of the chat, as a Claude Code Stop hook.
//
// usage: chat-options-check.mjs, with the hook's JSON on standard input
//
// It reads the reply that ends the turn, last_assistant_message in the hook's JSON, or else the last reply in
// the transcript the JSON names. It refuses the end of the turn once when the reply lays out options: a first
// option's label followed by a second's, such as a) then b), (a) then (b), a. then b. opening a line, or
// Option A then Option B, outside code blocks and code spans. The refusal asks for the options in the ticket's
// Question and one line that names the ticket's story and the ticket. A turn that goes on because a stop hook refused it is
// let through, so the pointer always gets out, and the hook stands aside with talk on questions, where the chat asks
// a creative choice in full. A refusal exits 2 with its reason, which Claude Code hands back to the agent.
import { existsSync, readFileSync } from 'node:fs';
import { asHook } from './as-hook.mjs';
import { isEntryPoint, proseLines } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { lastReply } from './transcript.mjs';

const QUESTIONS = 'questions';
const REFUSAL =
  "Refused: the reply lays out a question's options, which stand in its ticket, never in the chat. " +
  "Write the options into the ticket's Question where it lacks them, " +
  'then answer with one line that names the ticket\'s story by its id and title, and the ticket by its id, ' +
  'such as STORY-2 - User Onboarding - waits on your answer in FEAT-123 (The Conductor, What It Says).';

// The patterns of an option's label, for a letter or, after Option, a number.
function labels(letter, number) {
  const either = `[${letter}${letter.toUpperCase()}]`;
  return [
    new RegExp(`(?<![\\w(])\\(${either}\\)`),
    new RegExp(`(?<![\\w(])${either}\\)`),
    new RegExp(`(?:^|\\n)[ \\t]*(?:[-*][ \\t]+)?(?:\\*\\*)?${either}\\.(?:\\*\\*)?[ \\t]`),
    new RegExp(`\\b[Oo]ption[ \\t]+(?:${either}|${number})\\b`),
  ];
}
const FIRST = labels('a', '1');
const SECOND = labels('b', '2');

// Whether a reply lays out options: a first option's label, and a second's after it.
export function laysOutOptions(reply) {
  const prose = proseLines(reply).map(([, line]) => line).join('\n');
  return FIRST.some((first, index) => {
    const found = prose.match(first);
    return found !== null && SECOND[index].test(prose.slice(found.index + found[0].length));
  });
}

if (isEntryPoint(import.meta.url)) {
  asHook('The Chat Options Check', (payload) => {
    const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
    if (payload.stop_hook_active !== true && config.talk !== QUESTIONS && laysOutOptions(lastReply(payload))) {
      console.error(REFUSAL);
      throw new Exit(2);
    }
  });
}
