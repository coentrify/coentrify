// The cases of the World Graph spec, run against the base script with a fake model that replies a set graph.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';
import { apply, check, initial, look, reach, sourced } from '../../tools/scripts/world-graph.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const DESIGN = `# Last Ferry

- The beach where the player starts. A path leads north into a forest.
- The HUD shows a goal line at the top left and a health bar at the bottom left.
- At the fork, a phone rings: the phone shows a message from the ferry office.
`;

const node = (fields) => ({ at: null, leads: [], anywhere: false, from: null, does: [], ...fields });

const GRAPH = {
  start: 'beach',
  nodes: [
    node({ id: 'beach', name: 'the beach', is: 'Sand and a path north.', leads: ['fork'], source: 'The beach where the player starts' }),
    node({ id: 'fork', name: 'the fork', is: 'A fork in the forest.', source: 'At the fork, a phone rings' }),
    node({ id: 'rope', name: 'the rope', is: 'A rope.', at: 'rocks', source: 'The beach where the player starts' }),
    node({ id: 'goal', name: 'the goal line', is: 'Reach the harbor.', anywhere: true, source: 'The HUD shows a goal line at the top left' }),
    node({ id: 'phone', name: 'the phone', is: 'A message from the ferry office.', anywhere: true, from: 'fork', source: 'the phone shows a message from the ferry office' }),
    node({ id: 'clock', name: 'the clock', is: 'The time is 14:00.', anywhere: true, source: 'a clock on the HUD shows the time of day' }),
  ],
};

// Compiles the design with a fake model that replies the graph given, and a repair reply when asked for sources
// again, and returns the result and the graph written.
function compile(graph = GRAPH, reply = (text) => text, fixes = '[]') {
  project = new Project();
  const fake = `let text = ''; process.stdin.on('data', (chunk) => (text += chunk)); process.stdin.on('end', () => console.log(text.startsWith('The source of each node') ? ${JSON.stringify(fixes)} : ${JSON.stringify(reply(JSON.stringify(graph)))}));`;
  project.write('fake-model.mjs', fake).write('design.md', DESIGN);
  const result = project.run('world-graph.mjs', '--design', 'design.md', '--model', `${process.execPath} ${join(project.root, 'fake-model.mjs')}`, '--out', 'graph.json');
  let written;
  try {
    written = JSON.parse(readFileSync(join(project.root, 'graph.json'), 'utf8'));
  } catch {
    written = undefined;
  }
  return { ...result, graph: written };
}

test('a compiled graph is written, and a node whose source is not in the design is dropped as made up', () => {
  const { status, output, graph } = compile();
  assert.equal(status, 0, output);
  assert.deepEqual(graph.nodes.map((kept) => kept.id), ['beach', 'fork', 'rope', 'goal', 'phone']);
  assert.match(output, /dropped clock: its source is not in the design/);
});

test('a node whose source is not in the design is sent back once, and kept when its new source stands in the design', () => {
  const { output, graph } = compile(GRAPH, (text) => text, JSON.stringify([{ id: 'clock', source: 'a health bar at the bottom left' }]));
  assert.ok(graph.nodes.some((kept) => kept.id === 'clock'));
  assert.doesNotMatch(output, /dropped clock/);
});

test('a hidden node keeps without a perception, and a shown one without it is dropped', () => {
  const extra = [
    { id: 'time', name: 'the time of day', hidden: true, state: { time: '14:00' }, source: 'The beach where the player starts' },
    { id: 'ghost', name: 'a ghost', source: 'The beach where the player starts' },
  ];
  const { graph, output } = compile({ ...GRAPH, nodes: [...GRAPH.nodes, ...extra] });
  assert.equal(graph.nodes.find((kept) => kept.id === 'time').is, '');
  assert.match(output, /dropped ghost: no id, name or perception/);
});

test('a link to no node is dropped, and a path leads both ways', () => {
  const { output, graph } = compile();
  assert.equal(graph.nodes[2].at, null);
  assert.match(output, /dropped rope\.at\.rocks: a link to no node/);
  assert.deepEqual(graph.nodes[1].leads, ['beach']);
});

test('a reply with words or a fence around the JSON still compiles', () => {
  const { status, graph } = compile(GRAPH, (text) => `Here it is:\n\`\`\`json\n${text}\n\`\`\``);
  assert.equal(status, 0);
  assert.equal(graph.start, 'beach');
});

test('a source copied loosely stands in the design, and a phrase of no line does not', () => {
  assert.equal(sourced('a phone rings at the fork', DESIGN), true);
  assert.equal(sourced('a clock on the HUD shows the time', DESIGN), false);
});

test('a reply with no JSON, or a graph with no start among its nodes, stops with exit 1', () => {
  assert.equal(compile(GRAPH, () => 'no graph here').status, 1);
  assert.equal(compile({ ...GRAPH, start: 'harbor' }).status, 1);
});

test('within reach are the place, what stands at it, where it leads, and what is at hand once its place was visited, never a hidden node, and a look names the paths', () => {
  const { graph } = check(GRAPH, DESIGN);
  assert.deepEqual(reach(graph, 'beach', ['beach']).map((within) => within.id), ['beach', 'fork', 'goal']);
  assert.deepEqual(reach(graph, 'fork', ['beach', 'fork']).map((within) => within.id), ['fork', 'beach', 'goal', 'phone']);
  assert.equal(look(graph, graph.nodes[0]), 'Sand and a path north. Paths lead to the fork.');
  const placed = { ...graph, nodes: graph.nodes.map((each) => (each.id === 'rope' ? { ...each, at: 'beach' } : each)) };
  assert.deepEqual(reach(placed, 'beach', ['beach']).map((within) => within.id), ['beach', 'rope', 'fork', 'goal']);
  assert.equal(look(placed, placed.nodes[0]), 'Sand and a path north. You see the rope. Paths lead to the fork.');
  const hidden = { ...placed, nodes: placed.nodes.map((each) => (['rope', 'goal'].includes(each.id) ? { ...each, hidden: true } : each)) };
  assert.deepEqual(reach(hidden, 'beach', ['beach']).map((within) => within.id), ['beach', 'fork']);
  assert.equal(look(hidden, hidden.nodes[0]), 'Sand and a path north. Paths lead to the fork.');
});

test('a look shows the values a node holds, and a change applies only to a value the graph holds', () => {
  const { graph } = check({ ...GRAPH, nodes: GRAPH.nodes.map((each) => (each.id === 'goal' ? { ...each, state: { left: 6, done: false, list: ['x'] } } : each)) }, DESIGN);
  const now = initial(graph);
  assert.deepEqual(now.goal, { left: '6', done: 'false' });
  assert.equal(look(graph, graph.nodes[3], now), 'Reach the harbor. left: 6, done: false.');
  const { now: next, changes } = apply(now, 'SET: goal.left = 5\nSET: goal.new = 1\nSET: harbor.left = 2\nSET: none');
  assert.deepEqual(next.goal, { left: '5', done: 'false' });
  assert.deepEqual(changes, ['goal.left = 5']);
  assert.equal(now.goal.left, '6');
});

test('a missing argument refuses with exit 2', () => {
  project = new Project();
  assert.equal(project.run('world-graph.mjs', '--design', 'design.md').status, 2);
});
