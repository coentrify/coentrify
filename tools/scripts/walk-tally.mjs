#!/usr/bin/env node
// The Walk Tally: reads the trace of a thought walk and prints its findings, counted by code (The Thought Walk:
// Findings).
//
// usage: walk-tally.mjs <trace.jsonl> [--stall <n>] [--max-repeats <n>]
//
// The trace holds one step of the loop per line, as the Thought Walk writes it: the step's number, the question,
// the action, the concern, the result, the parts the design left undefined, the surprise, the questions open
// after it and the ones it forgot, and the game's end, or a last line that says why the walk stopped. A line out
// of that shape refuses with exit 1 and names the line and the field. Otherwise the tally prints the findings as
// markdown and exits 0, since a finding is a judgment for the project, never a failure: the tension, the open
// questions after each step; the feeling of each step; each question left open at the end, or open past --stall steps (5 unless given);
// each step whose action served something other than what mattered most; each question that once mattered most and was
// forgotten; each question forgotten past the cap; each concern before an action; each surprise; each part the design left
// undefined; and each act repeated past --max-repeats times (10 unless given), case and spacing aside. Bad
// arguments refuse with exit 2.
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const USAGE = 'usage: walk-tally.mjs <trace.jsonl> [--stall <n>] [--max-repeats <n>]';
const DEFAULT_STALL = 5;
const DEFAULT_MAX_REPEATS = 10;
const FLAGS = ['--stall', '--max-repeats'];
const STANDARD = 'The Thought Walk: Findings, standards/tests/the-thought-walk-findings.md';

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isTexts = (value) => Array.isArray(value) && value.every(isText);

// The fault of a step, or undefined for a step in shape.
export function fault(step) {
  if (step === null || typeof step !== 'object' || Array.isArray(step)) {
    return 'is no JSON object';
  }
  if (!Number.isInteger(step.step) || step.step < 1) {
    return 'has no step number';
  }
  if (isText(step.done)) {
    return isTexts(step.open) ? undefined : 'has no open list';
  }
  if (!isText(step.action)) {
    return 'has no action';
  }
  if (!isText(step.result)) {
    return 'has no result';
  }
  const list = ['open', 'forgotten', 'undefined'].find((field) => !isTexts(step[field] ?? []) || (field === 'open' && !Array.isArray(step.open)));
  return list === undefined ? undefined : `has no ${list} list of text`;
}

const key = (text) => text.trim().toLowerCase().replace(/\s+/g, ' ');

// The findings of a trace's steps, each list in the order of the trace.
export function tally(steps, { stall = DEFAULT_STALL, maxRepeats = DEFAULT_MAX_REPEATS } = {}) {
  const since = new Map();
  const stalled = new Map();
  const acts = new Map();
  for (const step of steps) {
    for (const question of step.open) {
      const first = since.get(key(question)) ?? step.step;
      since.set(key(question), first);
      if (step.step - first >= stall && !stalled.has(key(question))) {
        stalled.set(key(question), { question, from: first });
      }
    }
    for (const known of [...since.keys()]) {
      if (!step.open.some((question) => key(question) === known)) {
        since.delete(known);
      }
    }
    if (isText(step.action)) {
      const act = acts.get(key(step.action)) ?? { act: step.action, count: 0 };
      act.count += 1;
      acts.set(key(step.action), act);
    }
  }
  const last = steps.at(-1);
  return {
    steps: steps.length,
    ending: last?.done ?? (last?.end ? `the game's end, a ${last.end}` : 'the step limit'),
    tension: steps.map((step) => step.open.length),
    distracted: steps.filter((step) => step.distracted === true).map((step) => ({ step: step.step, question: step.serves ?? step.question, matters: step.matters })),
    dropped: steps.flatMap((step) => (step.dropped ?? []).map((question) => ({ question, step: step.step }))),
    feelings: steps.filter((step) => isText(step.feel)).map((step) => ({ step: step.step, feel: step.feel })),
    unanswered: last?.open ?? [],
    stalled: [...stalled.values()],
    forgotten: steps.flatMap((step) => (step.forgotten ?? []).map((question) => ({ question, step: step.step }))),
    concerns: steps.filter((step) => isText(step.concern)).map((step) => ({ step: step.step, action: step.action, concern: step.concern })),
    surprises: steps.filter((step) => step.surprise === true).map((step) => ({ step: step.step, expect: step.expect, result: step.result })),
    undefined: steps.flatMap((step) => (step.undefined ?? []).map((part) => ({ part, step: step.step }))),
    repeated: [...acts.values()].filter(({ count }) => count > maxRepeats),
    stall,
    maxRepeats,
  };
}

// The findings as markdown, a heading per kind that has any.
export function report(found) {
  const lines = [`${found.steps} steps, ended by ${found.ending}.`, '', `Tension, the questions open after each step: ${found.tension.join(' ')}`];
  if (found.feelings.length > 0) {
    lines.push('', '## Feelings', '', ...found.feelings.map(({ step, feel }) => `- step ${step}: ${feel}`));
  }
  const section = (title, items) => {
    if (items.length > 0) {
      lines.push('', `## ${title}`, '', ...items.map((item) => `- ${item}`));
    }
  };
  section('Unanswered', found.unanswered.map((question) => `"${question}", open at the end`));
  section('Stalled', found.stalled.map(({ question, from }) => `"${question}", open from step ${from} for ${found.stall} steps or more`));
  if (found.distracted.length > 0) {
    lines.push('', '## Distraction', '', `${found.distracted.length} of ${found.steps} steps chased something other than what mattered most.`, '', ...found.distracted.map(({ step, question, matters }) => `- step ${step}: chased "${question}" over "${matters}"`));
  }
  section('Dropped', found.dropped.map(({ question, step }) => `"${question}", once what mattered most, forgotten at step ${step}`));
  section('Forgotten', found.forgotten.map(({ question, step }) => `"${question}", forgotten at step ${step}, past the cap`));
  section('Concerns', found.concerns.map(({ step, action, concern }) => `step ${step}, before "${action}": ${concern}`));
  section('Surprises', found.surprises.map(({ step, expect, result }) => `step ${step}: expected ${expect}, and perceived ${result}`));
  section('Undefined', found.undefined.map(({ part, step }) => `step ${step}: ${part}`));
  section('Repeated', found.repeated.map(({ act, count }) => `"${act}" ${count} times, past ${found.maxRepeats}, a candidate for automation`));
  return `${lines.join('\n')}\n`;
}

function refuse(message, code) {
  console.error(`walk-tally: ${message}`);
  throw new Exit(code);
}

function limit(args, flag, fallback) {
  const index = args.indexOf(flag);
  if (index === -1) {
    return fallback;
  }
  const value = Number(args[index + 1]);
  if (!Number.isInteger(value) || value < 1) {
    refuse(`${flag} takes a whole number of 1 or more. ${USAGE}`, 2);
  }
  return value;
}

if (isEntryPoint(import.meta.url)) {
  const args = process.argv.slice(2);
  const path = args[0];
  const flags = args.slice(1);
  const known = flags.length % 2 === 0 && flags.every((arg, index) => index % 2 === 1 || FLAGS.includes(arg));
  if (path === undefined || path.startsWith('--') || !known) {
    refuse(USAGE, 2);
  }
  if (!existsSync(path)) {
    refuse(`${path} is no file. ${USAGE}`, 2);
  }
  const steps = [];
  readFileSync(path, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      if (line.trim() === '') {
        return;
      }
      let step;
      try {
        step = JSON.parse(line);
      } catch {
        step = undefined;
      }
      const problem = step === undefined ? 'is no JSON' : fault(step);
      if (problem !== undefined) {
        refuse(`${path}:${index + 1} ${problem}. Write the step in the shape the trace takes (${STANDARD}).`, 1);
      }
      steps.push(step);
    });
  process.stdout.write(report(tally(steps, { stall: limit(flags, '--stall', DEFAULT_STALL), maxRepeats: limit(flags, '--max-repeats', DEFAULT_MAX_REPEATS) })));
}
