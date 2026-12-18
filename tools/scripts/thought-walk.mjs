#!/usr/bin/env node
// The Thought Walk: runs a player that knows nothing through a game's design, one baby step at a time, and
// writes the trace the Walk Tally reads (The Thought Walk).
//
// usage: thought-walk.mjs (--design <file> [--design <file>...] | --world <graph> | --dream <seed> --dreamed <file>) --model <command>
//        [--world-model <command>] --trace <file> [--steps <n>] [--cap <n>] [--facts <n>] [--persona <file>]
//
// The parts stand in the thought-walk folder beside this script:
// - loop.mjs - a step recalls, focuses on a question, chooses an action, has the world answer it, and reads the result
// - memory.mjs - the facts on the mind, capped at --facts (8 unless given), long-term memory, and the questions on the
//   mind, capped at --cap (4 unless given)
// - struggle.mjs - fruitless tries, the questions given up, frustration and boredom
// - skills.mjs - a move that works alike twice, run as a habit with no model call for the pick
// - persona.mjs - a short list of flavor picks that reaches only the call that picks what to chase
// - prompts.mjs - each phase's brief, a fresh one with the player's memory alone
// - world.mjs - the world from the design's text, or from a world graph of one part (World Graph)
// - dream.mjs - dream walking: the world dreamed up from a seed as the player plays, written as a draft design
// - model.mjs - a model is a shell command that reads its prompt on standard input and prints its reply
// - words.mjs - how code reads a reply and tells whether two texts say the same
//
// The walk ends at the game's end, at --steps steps (40 unless given), or when the player has no question left.
// Each step is a line of the trace, written as it goes.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { design, seed } from './thought-walk/dream.mjs';
import { fresh, next, step } from './thought-walk/loop.mjs';
import { MAX_PICKS, persona } from './thought-walk/persona.mjs';

export { learnedAt, recall, recalledAt, remember, settle, strength, tied } from './thought-walk/memory.mjs';
export { outcome, seed, unmet } from './thought-walk/dream.mjs';
export { persona } from './thought-walk/persona.mjs';
export { prompts } from './thought-walk/prompts.mjs';
export { learn, skilled } from './thought-walk/skills.mjs';
export { moods, struggle } from './thought-walk/struggle.mjs';
export { alike, labeled, pointed, related, similar, words } from './thought-walk/words.mjs';

const USAGE = 'usage: thought-walk.mjs (--design <file> [--design <file>...] | --world <graph> | --dream <seed> --dreamed <file>) --model <command> [--world-model <command>] --trace <file> [--steps <n>] [--cap <n>] [--facts <n>] [--persona <file>]';
const DEFAULT_STEPS = 40;
const DEFAULT_CAP = 4;
const DEFAULT_FACTS = 8;

function refuse(message, code) {
  console.error(`thought-walk: ${message}`);
  throw new Exit(code);
}

function flags(args) {
  const values = { design: [] };
  for (let index = 0; index < args.length; index += 2) {
    const [flag, value] = [args[index], args[index + 1]];
    if (value === undefined || !['--design', '--world', '--dream', '--dreamed', '--model', '--world-model', '--trace', '--steps', '--cap', '--facts', '--persona'].includes(flag)) {
      refuse(USAGE, 2);
    }
    if (flag === '--design') {
      values.design.push(value);
    } else {
      values[flag.slice(2)] = value;
    }
  }
  return values;
}

// Reads a world graph the World Graph wrote, and refuses one with no start among its nodes.
function graphed(path) {
  let graph;
  try {
    graph = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    refuse(`${path} is no world graph as JSON. Compile one with world-graph.mjs. ${USAGE}`, 2);
  }
  if (!Array.isArray(graph?.nodes) || !graph.nodes.some((node) => node.id === graph.start)) {
    refuse(`${path} names no start among its nodes. Compile it again with world-graph.mjs. ${USAGE}`, 2);
  }
  // A graph corrected by hand may leave a field out, and an empty one stands in for it.
  const nodes = graph.nodes.map((node) => ({ at: null, leads: [], anywhere: false, hidden: false, from: null, state: {}, each: [], does: [], ...node }));
  return { ...graph, nodes };
}

function count(value, fallback, flag) {
  if (value === undefined) {
    return fallback;
  }
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    refuse(`${flag} takes a whole number of 1 or more. ${USAGE}`, 2);
  }
  return number;
}

if (isEntryPoint(import.meta.url)) {
  const values = flags(process.argv.slice(2));
  const worlds = [values.design.length > 0, values.world !== undefined, values.dream !== undefined].filter(Boolean).length;
  if (worlds !== 1 || (values.dream === undefined) !== (values.dreamed === undefined) || values.model === undefined || values.trace === undefined) {
    refuse(USAGE, 2);
  }
  const missing = [...values.design, ...[values.world, values.dream, values.persona].filter((path) => path !== undefined)].find((path) => !existsSync(path));
  if (missing !== undefined) {
    refuse(`${missing} is no file. ${USAGE}`, 2);
  }
  const run = {
    design: values.design.map((path) => readFileSync(path, 'utf8')).join('\n\n'),
    graph: values.world === undefined ? undefined : graphed(values.world),
    model: values.model,
    worldModel: values['world-model'] ?? values.model,
    cap: count(values.cap, DEFAULT_CAP, '--cap'),
    facts: count(values.facts, DEFAULT_FACTS, '--facts'),
    persona: values.persona === undefined ? undefined : persona(readFileSync(values.persona, 'utf8')),
    seed: values.dream === undefined ? undefined : seed(readFileSync(values.dream, 'utf8')),
  };
  if (run.seed !== undefined && (run.seed.name === null || run.seed.keywords.length === 0)) {
    refuse(`${values.dream} is no seed: give it a title and keywords as list items under a Keywords heading, with Limits and Flavors as you need. ${USAGE}`, 2);
  }
  if (run.persona !== undefined && (run.persona.name === null || run.persona.picks.length === 0 || run.persona.picks.length > MAX_PICKS)) {
    refuse(`${values.persona} is no persona: give it a title and 1 to ${MAX_PICKS} flavor picks as list items, under the layer headings of Game Flavors. ${USAGE}`, 2);
  }
  const steps = count(values.steps, DEFAULT_STEPS, '--steps');
  writeFileSync(values.trace, '');
  let state = run.seed === undefined ? fresh() : { ...fresh(), dreamt: run.seed.world };
  let ending = `the step limit of ${steps}`;
  for (let number = 1; number <= steps; number += 1) {
    const outcome = step(number, state, run);
    if (outcome.done !== undefined) {
      ending = outcome.done;
      appendFileSync(values.trace, `${JSON.stringify({ step: number, question: outcome.question ?? null, done: outcome.done, open: state.open })}\n`);
      break;
    }
    const { line } = outcome;
    appendFileSync(values.trace, `${JSON.stringify(line)}\n`);
    console.log(`${line.step}. ${line.question ?? '(start)'} -> ${line.action} -> ${line.result}`);
    state = next(state, outcome);
    if (line.end !== null) {
      ending = `the game's end, a ${line.end}`;
      break;
    }
  }
  if (run.seed !== undefined) {
    writeFileSync(values.dreamed, design(run.seed, state.dreamt, state.open, state.closed));
  }
  console.log(`thought-walk: the walk ended at ${ending}. The trace is ${values.trace}.${run.seed === undefined ? '' : ` The dreamed design is ${values.dreamed}.`}`);
}
