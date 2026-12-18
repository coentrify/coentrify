#!/usr/bin/env node
// The Walk Replay: replays the trace of a thought walk on a world graph in code, with no model, so a walk becomes a
// regression test of the part it walked (The Thought Walk: Findings).
//
// usage: walk-replay.mjs <trace.jsonl> --world <graph.json>
//
// Each step goes again to the thing the walk routed it to, by the kind it took: the start is looked at, a look or a
// move reads the thing as the graph shows it now, and the values each step set are set again, so a later look shows
// what it showed on the walk. A use plays a model's rules, so only whether the thing still has a rule is compared.
// A thing gone or out of reach, a use whose rule is gone, or a value set that the graph no longer holds breaks the
// step, and the replay exits 1. A look that reads otherwise is listed and passes, since a design may reword a thing.
// A use the walk found without a rule that has one now is listed as a part closed. A trace or graph out of shape,
// or bad arguments, refuse with exit 2.
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { apply, initial, look, reach } from './world-graph.mjs';

const USAGE = 'usage: walk-replay.mjs <trace.jsonl> --world <graph.json>';

// What the player perceives at the start: the start's look, and what is on screen and at hand there.
function start(graph, now) {
  const here = graph.nodes.find((node) => node.id === graph.start);
  const hand = reach(graph, graph.start, [graph.start]).filter((node) => node.anywhere);
  return `${look(graph, here, now)}${hand.length === 0 ? '' : ` On screen and at hand: ${hand.map((node) => node.name).join(', ')}.`}`;
}

// The walk's steps replayed on the graph: the steps that hold, the looks that read otherwise, the steps that break,
// and the uses that found no rule on the walk and have one now.
export function replay(graph, steps) {
  const byId = (id) => graph.nodes.find((node) => node.id === id);
  let place = graph.start;
  let visited = [graph.start];
  let now = initial(graph);
  const found = { steps: 0, held: 0, changed: [], broken: [], closed: [] };
  for (const step of steps.filter((each) => typeof each.result === 'string')) {
    found.steps += 1;
    const before = { changed: found.changed.length, broken: found.broken.length };
    const target = step.step === 1 ? byId(graph.start) : step.target === null || step.target === undefined ? null : byId(step.target);
    if (step.step === 1) {
      const shown = start(graph, now);
      if (shown !== step.result) {
        found.changed.push({ step: step.step, name: target.name, was: step.result, now: shown });
      }
    } else if (step.target !== null && step.target !== undefined) {
      const within = reach(graph, place, visited);
      if (target === undefined || !within.some((node) => node.id === target.id)) {
        found.broken.push({ step: step.step, problem: `${target?.name ?? step.target} is no longer within reach at ${byId(place)?.name ?? place}` });
      } else if (step.kind === 'use') {
        const open = `what happens when the player does "${step.action}" to ${target.name}`;
        const ruleless = (step.undefined ?? []).includes(open);
        if (ruleless && target.does.length > 0) {
          found.closed.push({ step: step.step, problem: `${target.name} now has a rule for "${step.action}", a part the walk found undefined` });
        }
        if (!ruleless && target.does.length === 0) {
          found.broken.push({ step: step.step, problem: `${target.name} has no rule left for "${step.action}"` });
        }
      } else {
        const shown = look(graph, target, now);
        if (shown !== step.result) {
          found.changed.push({ step: step.step, name: target.name, was: step.result, now: shown });
        }
        if (step.kind === 'go' && byId(place).leads.includes(target.id)) {
          place = target.id;
          visited = [...new Set([...visited, target.id])];
        }
      }
    }
    const set = Array.isArray(step.set) ? step.set : [];
    const applied = apply(now, set.map((change) => `SET: ${change}`).join('\n'));
    now = applied.now;
    for (const change of set.filter((each) => !applied.changes.includes(each))) {
      found.broken.push({ step: step.step, problem: `the walk set ${change}, a value the graph no longer holds` });
    }
    if (found.changed.length === before.changed && found.broken.length === before.broken) {
      found.held += 1;
    }
  }
  return found;
}

// The replay as markdown: the count, then a heading per kind of finding that has any.
export function report(found, name) {
  const lines = [`${found.steps} steps replayed on ${name}: ${found.held} hold, ${found.changed.length} read otherwise, ${found.broken.length} broken.`];
  const section = (title, items) => {
    if (items.length > 0) {
      lines.push('', `## ${title}`, '', ...items);
    }
  };
  section('Broken', found.broken.map(({ step, problem }) => `- step ${step}: ${problem}`));
  section(
    'Read Otherwise',
    found.changed.map(({ step, name: thing, was, now }) => `- step ${step}, ${thing}: was "${was}", now "${now}"`),
  );
  section('Closed', found.closed.map(({ step, problem }) => `- step ${step}: ${problem}`));
  return `${lines.join('\n')}\n`;
}

function refuse(message, code) {
  console.error(`walk-replay: ${message}`);
  throw new Exit(code);
}

if (isEntryPoint(import.meta.url)) {
  const args = process.argv.slice(2);
  const [path, flag, graphPath] = args;
  if (args.length !== 3 || flag !== '--world' || path.startsWith('--')) {
    refuse(USAGE, 2);
  }
  for (const file of [path, graphPath]) {
    if (!existsSync(file)) {
      refuse(`${file} is no file. ${USAGE}`, 2);
    }
  }
  let graph;
  try {
    graph = JSON.parse(readFileSync(graphPath, 'utf8'));
  } catch {
    graph = undefined;
  }
  if (!Array.isArray(graph?.nodes) || !graph.nodes.some((node) => node.id === graph.start)) {
    refuse(`${graphPath} is no world graph with its start among its nodes. Compile it with world-graph.mjs. ${USAGE}`, 2);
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
      if (!Number.isInteger(step?.step) || step.step < 1) {
        refuse(`${path}:${index + 1} is no step of a thought walk's trace, which holds its number in step. ${USAGE}`, 2);
      }
      steps.push(step);
    });
  const found = replay(graph, steps);
  process.stdout.write(report(found, graphPath));
  if (found.broken.length > 0) {
    throw new Exit(1);
  }
}
