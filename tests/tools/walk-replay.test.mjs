// The cases of the Walk Replay spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const node = (id, fields) => ({ id, name: id[0].toUpperCase() + id.slice(1), is: `The ${id}.`, at: null, leads: [], anywhere: false, from: null, does: [], ...fields });
const GRAPH = {
  start: 'beach',
  nodes: [
    node('beach', { leads: ['fork'] }),
    node('clock', { is: 'A clock showing {time}.', anywhere: true, state: { time: '7:00' } }),
    node('fork', { leads: ['beach'] }),
    node('axe', { at: 'fork', does: ['chops a tree, ten minutes'] }),
    node('sign', { at: 'fork' }),
  ],
};
const step = (number, fields) => ({ step: number, action: 'look', result: '', target: null, kind: null, set: [], undefined: [], ...fields });
const TRACE = [
  step(1, { result: 'The beach. Paths lead to Fork. On screen and at hand: Clock.', target: 'beach', kind: 'look' }),
  step(2, { action: 'read the clock', result: 'A clock showing 7:00.', target: 'clock', kind: 'look' }),
  step(3, { action: 'walk to the fork', result: 'The fork. You see Axe, Sign. Paths lead to Beach.', target: 'fork', kind: 'go' }),
  step(4, { action: 'chop a tree', result: 'You chop a tree.', target: 'axe', kind: 'use', set: ['clock.time = 7:10'] }),
  step(5, { action: 'read the clock', result: 'A clock showing 7:10.', target: 'clock', kind: 'look' }),
  step(6, { action: 'push the sign', result: 'Nothing happens.', target: 'sign', kind: 'use', undefined: ['what happens when the player does "push the sign" to Sign'] }),
  step(7, { action: 'fly', result: 'Nothing like that is within reach at Fork.' }),
  { step: 8, done: 'the step limit', open: [] },
];

// Replays the trace on a graph changed by the function given, and returns the run.
function replay(change = (graph) => graph, trace = TRACE) {
  project = new Project();
  project.write('walk.jsonl', `${trace.map((line) => (typeof line === 'string' ? line : JSON.stringify(line))).join('\n')}\n`);
  project.write('graph.json', JSON.stringify(change(structuredClone(GRAPH))));
  return project.run('walk-replay.mjs', 'walk.jsonl', '--world', 'graph.json');
}

const without = (graph, id) => ({ ...graph, nodes: graph.nodes.filter((each) => each.id !== id) });
const changed = (graph, id, fields) => ({ ...graph, nodes: graph.nodes.map((each) => (each.id === id ? { ...each, ...fields } : each)) });

test('a walk replayed on the graph it walked holds at every step, the values it set set again, and exits 0', () => {
  const { status, output } = replay();
  assert.equal(status, 0, output);
  assert.equal(output, '7 steps replayed on graph.json: 7 hold, 0 read otherwise, 0 broken.\n');
});

test('a look that reads otherwise is listed with what it was and what it is, and passes', () => {
  const { status, output } = replay((graph) => changed(graph, 'clock', { is: 'A wall clock reading {time}.' }));
  assert.equal(status, 0, output);
  assert.match(output, /5 hold, 2 read otherwise, 0 broken\.\n\n## Read Otherwise\n\n- step 2, Clock: was "A clock showing 7:00\.", now "A wall clock reading 7:00\."\n- step 5, Clock: was "A clock showing 7:10\.", now "A wall clock reading 7:10\."\n$/);
});

test('a thing gone, or out of reach, breaks its step and exits 1', () => {
  const gone = replay((graph) => without(graph, 'axe'));
  assert.equal(gone.status, 1);
  assert.match(gone.output, /## Broken\n\n- step 4: axe is no longer within reach at Fork\n/);
  const cut = replay((graph) => changed(graph, 'beach', { leads: [] }));
  assert.equal(cut.status, 1);
  assert.match(cut.output, /- step 3: Fork is no longer within reach at Beach\n- step 4: Axe is no longer within reach at Beach\n/);
});

test('a use whose rule is gone breaks, and a use the walk found without a rule that has one now is closed', () => {
  const ruleless = replay((graph) => changed(graph, 'axe', { does: [] }));
  assert.equal(ruleless.status, 1);
  assert.match(ruleless.output, /- step 4: Axe has no rule left for "chop a tree"\n/);
  const ruled = replay((graph) => changed(graph, 'sign', { does: ['tips over'] }));
  assert.equal(ruled.status, 0, ruled.output);
  assert.match(ruled.output, /## Closed\n\n- step 6: Sign now has a rule for "push the sign", a part the walk found undefined\n/);
});

test('a value the walk set that the graph no longer holds breaks its step', () => {
  const { status, output } = replay((graph) => changed(graph, 'clock', { is: 'A clock.', state: {} }));
  assert.equal(status, 1);
  assert.match(output, /- step 4: the walk set clock\.time = 7:10, a value the graph no longer holds\n/);
});

test('a missing world, a graph without its start, and a line with no step refuse with exit 2', () => {
  project = new Project();
  project.write('walk.jsonl', `${JSON.stringify(TRACE[0])}\n`).write('graph.json', JSON.stringify({ start: 'nowhere', nodes: [] }));
  assert.equal(project.run('walk-replay.mjs', 'walk.jsonl').status, 2);
  assert.equal(project.run('walk-replay.mjs', 'walk.jsonl', '--world', 'missing.json').status, 2);
  assert.equal(project.run('walk-replay.mjs', 'walk.jsonl', '--world', 'graph.json').status, 2);
  assert.equal(replay(undefined, ['{"result": "x"}']).status, 2);
});
