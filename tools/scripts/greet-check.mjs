#!/usr/bin/env node
// The Greet Check: holds the greeting to one closing reply per new coentrify version, as a Claude Code Stop hook.
//
// usage: greet-check.mjs, with the hook's JSON on standard input
//
// The greeting means that coentrify did something: a new version reached the project. The version greeted last
// stands in coentrify-greeted in the git common dir, shared by every worktree, and the version is new where
// coentrify.json names another one. In the main checkout, a closing reply that lacks the greeting on a new version is
// refused once with exit 2, its reason holding the banner, and a reply that shows it records the version, also on a
// turn that goes on after a stop hook's refusal. In any checkout, a reply that shows the greeting on a version
// greeted already is refused, and a worktree is never asked the greeting. With no record, the version is recorded
// and nothing is asked, so a first setup shows its full banner and adopting the check asks no greeting. On any turn,
// a reply whose greeting block is not the banner as it is, stands twice, or stands after another block is refused.
// The banner is read from the fenced block under the entry point's greeting line, or else from Greet in the
// onboarding page. The closing reply is last_assistant_message, or else the transcript's last reply.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const SOURCE = join('node_modules', 'coentrify', 'src');
const ONBOARDING = join(SOURCE, 'onboarding.md');
const ENTRY_POINTS = ['CLAUDE.md', 'AGENTS.md'];
const CONFIG = 'coentrify.json';
const GREETED = 'coentrify-greeted';
const FENCE = /```\n([\s\S]*?)\n```/;
const FENCES = /```[^\n]*\n([\s\S]*?)\n```/g;
const GREETING_LINE = /^.*\bgreeting\b.*$/im;
const GREET_SECTION = /^## Greet\n([\s\S]*?)(?=^## )/m;
const FIX = "The greeting shows once per new coentrify version, at the top of the first closing reply in the main checkout once the project reaches it, exactly as the banner, with no other block before it (the entry point's greeting line, Greet in the onboarding)";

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

function lastReply(payload, transcript) {
  if (typeof payload.last_assistant_message === 'string') {
    return payload.last_assistant_message;
  }
  return transcript.filter((entry) => entry.type === 'assistant').map((entry) => textOf(entry.message?.content)).filter(Boolean).at(-1) ?? '';
}

const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : undefined);

// What the check asks of a closing reply, if anything, and the version to record: the greeting once per new version
// in the main checkout, never twice, and never in a worktree.
export function decide({ shows, version, greeted, main, active }) {
  if (version === undefined) {
    return {};
  }
  if (greeted === undefined) {
    return { record: main ? version : undefined };
  }
  if (greeted === version) {
    return shows && !active ? { refuse: `the greeting shows on ${version}, greeted already` } : {};
  }
  if (!main) {
    return {};
  }
  if (shows) {
    return { record: version };
  }
  return active ? {} : { refuse: `the project reached coentrify ${version}, and the closing reply lacks the greeting` };
}

function gitPath(flag) {
  const result = spawnSync('git', ['rev-parse', flag], { encoding: 'utf8' });
  const path = (result.stdout ?? '').trim();
  return result.status === 0 && path !== '' ? (isAbsolute(path) ? path : join(process.cwd(), path)) : null;
}

const refuse = (reason, text) => {
  console.error(`Refused: ${reason}. ${FIX}:\n\n\`\`\`\n${text}\n\`\`\``);
  throw new Exit(2);
};

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const active = payload.stop_hook_active === true;
  const onboarding = read(ONBOARDING);
  const text = banner(ENTRY_POINTS.map(read).find((entry) => entry !== undefined), onboarding);
  if (text !== undefined) {
    const reply = lastReply(payload, entries(payload.transcript_path));
    const wrong = wrongGreeting(reply, [text, fullBanner(onboarding)].filter(Boolean));
    if (wrong !== undefined && !active) {
      refuse(wrong, text);
    }
    const [own, common] = [gitPath('--git-dir'), gitPath('--git-common-dir')];
    const config = existsSync(CONFIG) ? JSON.parse(readFileSync(CONFIG, 'utf8')) : {};
    if (common !== null) {
      const file = join(common, GREETED);
      const { record, refuse: reason } = decide({
        shows: greets(reply, text),
        version: typeof config.version === 'string' ? config.version : undefined,
        greeted: existsSync(file) ? readFileSync(file, 'utf8').trim() : undefined,
        main: own === common,
        active,
      });
      if (record !== undefined) {
        writeFileSync(file, `${record}\n`);
      }
      if (reason !== undefined) {
        refuse(reason, text);
      }
    }
  }
}
