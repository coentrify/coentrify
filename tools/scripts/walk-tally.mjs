#!/usr/bin/env node
// The Walk Tally: reads the trace of a thought walk and prints its findings, counted by code (The Thought Walk: Findings).
//
// usage: walk-tally.mjs <trace.jsonl> [--max-steps <n>] [--max-repeats <n>]
//
// The trace holds one step per line, a JSON object: goal, need, expected, basis (convention or introduced),
// outcome (found, elsewhere, missing or deliberate), where for a need found elsewhere, introduced (true or false)
// for a deliberate absence, and act, what the user did next. A line out of that shape refuses with exit 1 and
// names the line and the field. Otherwise the tally prints the findings as markdown and exits 0, since a finding
// is a judgment for the project, never a failure: each missing need, each need found elsewhere, each deliberate
// absence not introduced, each goal past --max-steps steps and each act repeated past --max-repeats times, both
// 10 unless given. A trace with none prints that it has no findings. Bad arguments refuse with exit 2.
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const USAGE = 'usage: walk-tally.mjs <trace.jsonl> [--max-steps <n>] [--max-repeats <n>]';
const DEFAULT_MAX_STEPS = 10;
const DEFAULT_MAX_REPEATS = 10;
const BASES = ['convention', 'introduced'];
const OUTCOMES = ['found', 'elsewhere', 'missing', 'deliberate'];
const TEXT_FIELDS = ['goal', 'need', 'expected', 'act'];
const STANDARD = 'The Thought Walk: Findings, standards/tests/the-thought-walk-findings.md';

const isText = (value) => typeof value === 'string' && value.trim() !== '';

// The fault of a step, or undefined for a step in shape.
export function fault(step) {
  if (step === null || typeof step !== 'object' || Array.isArray(step)) {
    return 'is no JSON object';
  }
  const missing = TEXT_FIELDS.find((field) => !isText(step[field]));
  if (missing !== undefined) {
    return `has no ${missing}`;
  }
  if (!BASES.includes(step.basis)) {
    return `has basis ${JSON.stringify(step.basis)}, and a basis is one of ${BASES.join(', ')}`;
  }
  if (!OUTCOMES.includes(step.outcome)) {
    return `has outcome ${JSON.stringify(step.outcome)}, and an outcome is one of ${OUTCOMES.join(', ')}`;
  }
  if (step.outcome === 'elsewhere' && !isText(step.where)) {
    return 'is found elsewhere, and names no where';
  }
  if (step.outcome === 'deliberate' && typeof step.introduced !== 'boolean') {
    return 'is a deliberate absence, and has no introduced of true or false';
  }
  return undefined;
}

const key = (text) => text.trim().toLowerCase().replace(/\s+/g, ' ');

// The findings of a trace's steps, each list in the order of the trace.
export function tally(steps, { maxSteps = DEFAULT_MAX_STEPS, maxRepeats = DEFAULT_MAX_REPEATS } = {}) {
  const goals = new Map();
  const acts = new Map();
  for (const step of steps) {
    goals.set(step.goal, (goals.get(step.goal) ?? 0) + 1);
    const act = acts.get(key(step.act)) ?? { act: step.act, count: 0 };
    act.count += 1;
    acts.set(key(step.act), act);
  }
  return {
    steps: steps.length,
    goals: goals.size,
    missing: steps.filter((step) => step.outcome === 'missing'),
    elsewhere: steps.filter((step) => step.outcome === 'elsewhere'),
    notIntroduced: steps.filter((step) => step.outcome === 'deliberate' && step.introduced === false),
    longGoals: [...goals].filter(([, count]) => count > maxSteps).map(([goal, count]) => ({ goal, count })),
    repeated: [...acts.values()].filter(({ count }) => count > maxRepeats),
    maxSteps,
    maxRepeats,
  };
}

// The findings as markdown, a heading per kind that has any.
export function report(found) {
  const lines = [`${found.steps} steps over ${found.goals} goals.`];
  const section = (title, items) => {
    if (items.length > 0) {
      lines.push('', `## ${title}`, '', ...items.map((item) => `- ${item}`));
    }
  };
  section('Missing', found.missing.map((step) => `"${step.need}" for "${step.goal}", expected ${step.expected} (${step.basis})`));
  section('Found Elsewhere', found.elsewhere.map((step) => `"${step.need}" for "${step.goal}", expected ${step.expected} (${step.basis}), found ${step.where}`));
  section('Not Introduced', found.notIntroduced.map((step) => `"${step.need}" for "${step.goal}", a deliberate absence the user has not met yet`));
  section('Too Many Steps', found.longGoals.map(({ goal, count }) => `"${goal}" took ${count} steps, past ${found.maxSteps}`));
  section('Repeated', found.repeated.map(({ act, count }) => `"${act}" ${count} times, past ${found.maxRepeats}, a candidate for automation`));
  if (lines.length === 1) {
    lines.push('No findings.');
  }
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
  const known = flags.every((arg, index) => (index % 2 === 0 ? ['--max-steps', '--max-repeats'].includes(arg) : true)) && flags.length % 2 === 0;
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
  process.stdout.write(report(tally(steps, { maxSteps: limit(flags, '--max-steps', DEFAULT_MAX_STEPS), maxRepeats: limit(flags, '--max-repeats', DEFAULT_MAX_REPEATS) })));
}
