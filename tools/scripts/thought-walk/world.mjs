// The world of the Thought Walk: the text of the design, a model briefed fresh with it, or a graph of one part,
// whose looks and moves code reads (The Thought Walk, World Graph).
import { apply, initial, look, reach } from '../world-graph.mjs';
import { ask } from './model.mjs';
import { prompts } from './prompts.mjs';
import { labeled, pointed } from './words.mjs';

const unruled = (answer) => answer.split('\n').filter((line) => !/^\W*(UNDEFINED|END)\W*:/i.test(line.trim())).join(' ').trim();

// The world from the design: a model briefed with the design answers the action.
export function described(run, state, action) {
  const answer = ask(run.worldModel, prompts.world(run.design, state.log, action));
  return { result: unruled(answer), undefined: labeled(answer, 'UNDEFINED'), end: labeled(answer, 'END')[0]?.toLowerCase() ?? null };
}

// The world from the graph: the start, a look and a move are read from the graph by code, a model routes the action
// to a thing within reach, and a model plays the rules of a thing the player uses. A use with no rule leaves a part
// of the design open. The values the nodes hold live in code, a rule changes only a value the graph holds, and
// after every step the ongoing rules, such as a clock's, run.
export function queried(run, state, action, starting) {
  const { graph } = run;
  const byId = (id) => graph.nodes.find((node) => node.id === id);
  if (starting) {
    const at = [graph.start];
    const now = initial(graph);
    const hand = reach(graph, graph.start, at).filter((node) => node.anywhere);
    const shown = hand.length === 0 ? '' : ` On screen and at hand: ${hand.map((node) => node.name).join(', ')}.`;
    return { result: `${look(graph, byId(graph.start), now)}${shown}`, undefined: [], end: null, place: graph.start, visited: at, values: now, set: [], target: graph.start, kind: 'look' };
  }
  const outcome = acted(run, state, action, byId);
  const each = graph.nodes.flatMap((node) => node.each.map((rule) => `${node.id}: ${rule}`));
  if (each.length === 0) {
    return outcome;
  }
  const passed = apply(outcome.values, ask(run.worldModel, prompts.passing(each, held(outcome.values), action, outcome.result)));
  return { ...outcome, values: passed.now, set: [...outcome.set, ...passed.changes] };
}

const held = (values, ids = Object.keys(values)) => ids.flatMap((id) => Object.entries(values[id] ?? {}).map(([name, value]) => `${id}.${name} = ${value}`));

// One action on the graph: routed by a model, a look or a move read by code, and a use played from its rules.
function acted(run, state, action, byId) {
  const { graph } = run;
  const now = state.values;
  const here = byId(state.place);
  const within = reach(graph, state.place, state.visited);
  const route = ask(run.worldModel, prompts.route(here.name, within.map((node) => node.name), action));
  const target = pointed(labeled(route, 'TARGET')[0], within);
  const kind = (labeled(route, 'KIND')[0] ?? 'look').toLowerCase().match(/look|go|use/)?.[0] ?? 'look';
  const plain = { undefined: [], end: null, values: now, set: [], kind };
  if (target === undefined) {
    return { ...plain, result: `Nothing like that is within reach at ${here.name}.`, target: null };
  }
  if (kind === 'go' && here.leads.includes(target.id)) {
    return { ...plain, result: look(graph, target, now), place: target.id, visited: [...new Set([...state.visited, target.id])], target: target.id };
  }
  if (kind !== 'use') {
    return { ...plain, result: look(graph, target, now), target: target.id };
  }
  const open = [`what happens when the player does "${action}" to ${target.name}`];
  if (target.does.length === 0) {
    return { ...plain, result: 'Nothing happens.', undefined: open, target: target.id };
  }
  const answer = ask(run.worldModel, prompts.rules(target, held(now, within.map((node) => node.id)), state.log, action));
  const result = answer
    .split('\n')
    .filter((line) => !/^\W*(UNDEFINED|END|SET)\W*:/i.test(line.trim()))
    .join(' ')
    .trim();
  const changed = apply(now, answer);
  return {
    ...plain,
    result: result === '' ? 'Nothing happens.' : result,
    undefined: result === '' && labeled(answer, 'UNDEFINED').length === 0 ? open : labeled(answer, 'UNDEFINED'),
    end: labeled(answer, 'END')[0]?.toLowerCase() ?? null,
    values: changed.now,
    set: changed.changes,
    target: target.id,
  };
}
