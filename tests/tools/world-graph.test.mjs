// The cases of the World Graph spec, run against the base script with a fake model that replies a set graph.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';
import { apply, check, initial, look, prompt, reach, review, sourced } from '../../tools/scripts/world-graph.mjs';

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
function compile(graph = GRAPH, reply = (text) => text, fixes = '[]', reviewed = undefined) {
  project = new Project();
  const answer = (text) => JSON.stringify(text);
  const fake = `let text = ''; process.stdin.on('data', (chunk) => (text += chunk)); process.stdin.on('end', () => console.log(text.startsWith('The source of each node') ? ${answer(fixes)} : text.startsWith('Below are a game design') ? ${answer(reviewed ?? '')} : ${answer(reply(JSON.stringify(graph)))}));`;
  project.write('fake-model.mjs', fake).write('design.md', DESIGN);
  const model = `${process.execPath} ${join(project.root, 'fake-model.mjs')}`;
  const review = reviewed === undefined ? [] : ['--review-model', model];
  const result = project.run('world-graph.mjs', '--design', 'design.md', '--model', model, ...review, '--out', 'graph.json');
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

test('a thing that stands at a thing within reach is within reach, unless hidden', () => {
  const { graph } = check(GRAPH, DESIGN);
  const nested = { ...graph, nodes: graph.nodes.map((each) => (each.id === 'rope' ? { ...each, at: 'beach' } : each.id === 'phone' ? { ...each, anywhere: false, at: 'rope' } : each)) };
  assert.deepEqual(reach(nested, 'beach', ['beach']).map((within) => within.id), ['beach', 'rope', 'phone', 'fork', 'goal']);
  const hidden = { ...nested, nodes: nested.nodes.map((each) => (each.id === 'rope' ? { ...each, hidden: true } : each)) };
  assert.deepEqual(reach(hidden, 'beach', ['beach']).map((within) => within.id), ['beach', 'fork', 'goal']);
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

test('a review replaces the graph with its corrected one through the same check, and prints what it changed', () => {
  const corrected = {
    ...GRAPH,
    nodes: [
      ...GRAPH.nodes.filter((each) => !['phone', 'clock'].includes(each.id)).map((each) => (each.id === 'goal' ? { ...each, state: { held: 'nothing' } } : each)),
      node({ id: 'ghost', name: 'a ghost', is: 'A ghost.', source: 'a ghost walks the shore at night' }),
    ],
  };
  const { status, output, graph } = compile(GRAPH, (text) => text, '[]', JSON.stringify(corrected));
  assert.equal(status, 0, output);
  assert.match(output, /review: removed phone/);
  assert.match(output, /review: goal gained held = nothing/);
  assert.match(output, /dropped ghost: its source is not in the design/);
  assert.deepEqual(graph.nodes.map((kept) => kept.id), ['beach', 'fork', 'rope', 'goal']);
});

test('a review with no graph leaves the compile standing', () => {
  const { status, output, graph } = compile(GRAPH, (text) => text, '[]', 'looks fine to me');
  assert.equal(status, 0, output);
  assert.match(output, /review: the review gave no graph with a start, and the compile stands/);
  assert.ok(graph.nodes.some((kept) => kept.id === 'phone'));
});

test('a missing argument refuses with exit 2', () => {
  project = new Project();
  assert.equal(project.run('world-graph.mjs', '--design', 'design.md').status, 2);
});

test('the compile and the review ask for the text a thing shows word for word in what the node is, never in its rules', () => {
  assert.match(prompt('a card'), /"is": "[^"]*the text it shows word for word, such as the words on a card or a sign/);
  assert.match(review({ start: 'beach', nodes: [] }, 'a card'), /The text a thing shows, such as the words on a card or a sign, stands word for word in what the node is, never in its rules/);
});

test('a look reads each {name} in what a node is from the value it names, and lists only the values the text does not show', () => {
  const node = { id: 'goal', name: 'the goal line', is: 'Build the raft: {planks} of 12 planks. {nails} nails.', at: null, leads: [], state: { planks: '0', rested: 'no' } };
  const graph = { start: 'goal', nodes: [node] };
  assert.equal(look(graph, node, { goal: { planks: '3', rested: 'no' } }), 'Build the raft: 3 of 12 planks. {nails} nails. rested: no.');
});
