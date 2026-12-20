#!/usr/bin/env node
// The Greet Check: holds the greeting at the top of a command's closing reply, as a Claude Code Stop hook.
//
// usage: greet-check.mjs, with the hook's JSON on standard input
//
// It reads the turn's prompt, the message the director wrote that started the turn, in the transcript the JSON
// names, past tool results, hook feedback, system reminders and messages of other sessions. A turn that a task's
// notification or another session's message started, after the previous turn's last reply, has no prompt. A prompt names a command when it holds
// a command of more than one word from the commands page, such as coentrify update, as a whole phrase anywhere,
// case aside, backticks allowed, or the bare coentrify as a line of its own. The closing reply,
// last_assistant_message or else the transcript's last reply, holds the greeting when it holds the banner's last
// line. On any turn, a reply whose greeting block is not the banner as it is, stands twice, or stands after
// another block is refused. Where a command's reply lacks the line, the hook refuses once with exit 2, and its reason holds the banner, read from the
// fenced block under the entry point's greeting line, or else from Greet in the onboarding page. A turn a stop hook
// already refused passes, and so does every other turn, silently. A command matched by intent alone, and a
// follow-up turn inside a command, cannot be told by code and stay the session's judgment.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const SOURCE = join('node_modules', 'coentrify', 'src');
const COMMANDS_PAGE = join(SOURCE, 'commands.md');
const ONBOARDING = join(SOURCE, 'onboarding.md');
const ENTRY_POINTS = ['CLAUDE.md', 'AGENTS.md'];
const COMMAND_HEADING = /^## `(coentrify[a-z ]*)`$/gm;
const BARE = 'coentrify';
const FENCE = /```\n([\s\S]*?)\n```/;
const FENCES = /```[^\n]*\n([\s\S]*?)\n```/g;
const GREETING_LINE = /^.*\bgreeting\b.*$/im;
const GREET_SECTION = /^## Greet\n([\s\S]*?)(?=^## )/m;
const REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;
const HOOK_FEEDBACK = /^Stop hook feedback/;
const END_TURN = 'end_turn';

// The commands the commands page names, read at run time.
export function commands(page) {
  return [...page.matchAll(COMMAND_HEADING)].map((match) => match[1]);
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Whether a prompt names a command: a phrase of more than one word anywhere, the bare word as a line of its own.
export function namesCommand(prompt, names) {
  return names.some((name) => {
    if (name === BARE) {
      return prompt.split('\n').some((line) => line.trim().replace(/^`|`$/g, '').toLowerCase() === BARE);
    }
    return new RegExp(`(?<![\\w-])\`?${escape(name).replace(/ /g, '\\s+')}\`?(?![\\w-])`, 'i').test(prompt);
  });
}

// The banner: the fenced block under the entry point's greeting line, or else the first under Greet.
export function banner(entryPoint, onboarding) {
  const line = entryPoint?.match(GREETING_LINE);
  const fromEntry = line ? entryPoint.slice(line.index).match(FENCE)?.[1] : undefined;
  return fromEntry ?? onboarding?.match(GREET_SECTION)?.[1].match(FENCE)?.[1];
}

// The full banner of a first setup: the fenced block in Greet that follows the plain one.
export function fullBanner(onboarding) {
  return [...(onboarding?.match(GREET_SECTION)?.[1] ?? '').matchAll(FENCES)].map((match) => match[1])[1];
}

const lines = (text) => text.split('\n').map((line) => line.trimEnd());
const same = (block, text) => lines(block).join('\n') === lines(text).join('\n');

// What is wrong with a reply's greeting, if anything: a greeting block is a fenced block whose first line is the
// banner's first line, case aside, or that holds the tagline, the banner's last line. A reply holds at most one,
// as its first fenced block, exactly as a banner of Greet.
export function wrongGreeting(reply, banners) {
  const first = banners[0].trim().split('\n')[0].trim().toLowerCase();
  const tagline = banners[0].trim().split('\n').at(-1).trim();
  const blocks = [...reply.matchAll(FENCES)].map((match) => match[1]);
  const greeting = blocks.map((block) => block.trim().split('\n')[0].trim().toLowerCase() === first || lines(block).some((line) => line.trim() === tagline));
  const count = greeting.filter(Boolean).length;
  if (count === 0) {
    return undefined;
  }
  if (count > 1) {
    return 'the reply holds the greeting more than once';
  }
  if (!greeting[0]) {
    return 'another block stands before the greeting';
  }
  return banners.some((text) => same(blocks[0], text)) ? undefined : 'the greeting block is not the banner as it is';
}

// Whether a reply holds the greeting: the banner's last line, the one every banner shares.
export function greets(reply, text) {
  const last = text.trim().split('\n').at(-1).trim();
  return reply.split('\n').some((line) => line.trim() === last);
}

function entries(path) {
  if (!path || !existsSync(path)) {
    return [];
  }
  return readFileSync(path, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return undefined;
      }
    })
    .filter(Boolean);
}

const textOf = (content) =>
  typeof content === 'string' ? content : Array.isArray(content) ? content.filter((part) => part.type === 'text').map((part) => part.text).join('\n') : '';

// The message that started the turn: the earliest one the director wrote after the previous turn's last reply,
// past tool results, hook feedback, system reminders and messages of other sessions. A turn started by a task's
// notification or another session's message, with no prompt of the director's, has no prompt, so it passes.
export function lastPrompt(transcript) {
  const reversed = [...transcript].reverse();
  let index = 0;
  while (index < reversed.length && reversed[index].type === 'assistant') {
    index += 1;
  }
  let started = '';
  for (const entry of reversed.slice(index)) {
    if (entry.type === 'assistant' && entry.message?.stop_reason === END_TURN) {
      break;
    }
    if (entry.type !== 'user' || entry.isMeta === true) {
      continue;
    }
    const text = textOf(entry.message?.content).replace(REMINDER, '').trim();
    if (text === '' || HOOK_FEEDBACK.test(text)) {
      continue;
    }
    started = text;
  }
  return started.startsWith('<') ? '' : started;
}

function lastReply(payload, transcript) {
  if (typeof payload.last_assistant_message === 'string') {
    return payload.last_assistant_message;
  }
  return transcript.filter((entry) => entry.type === 'assistant').map((entry) => textOf(entry.message?.content)).filter(Boolean).at(-1) ?? '';
}

const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : undefined);

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const page = read(COMMANDS_PAGE);
  if (payload.stop_hook_active !== true && page !== undefined) {
    const transcript = entries(payload.transcript_path);
    const entryPoint = ENTRY_POINTS.map(read).find((text) => text !== undefined);
    const onboarding = read(ONBOARDING);
    const text = banner(entryPoint, onboarding);
    const wrong = text === undefined ? undefined : wrongGreeting(lastReply(payload, transcript), [text, fullBanner(onboarding)].filter(Boolean));
    if (wrong !== undefined) {
      console.error(
        `Refused: ${wrong}. The greeting block opens the reply once, exactly as the banner, with no other block before it (the entry point's greeting line, Greet in the onboarding):\n\n\`\`\`\n` +
          text +
          '\n```',
      );
      throw new Exit(2);
    }
    if (text !== undefined && namesCommand(lastPrompt(transcript), commands(page)) && !greets(lastReply(payload, transcript), text)) {
      console.error(
        "Refused: the prompt named a coentrify command, and the closing reply lacks the greeting. Show the banner once at the top of the command's closing reply, as it is (the entry point's greeting line, Greet in the onboarding):\n\n```\n" +
          text +
          '\n```',
      );
      throw new Exit(2);
    }
  }
}
