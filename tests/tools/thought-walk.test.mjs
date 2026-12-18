// The cases of the Thought Walk spec, run against the base script with a scripted fake model.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { alike, learn, moods, outcome, persona, unmet, recall, related, recalledAt, remember, learnedAt, strength, tied, settle, seed, similar, skilled, struggle, words } from '../../tools/scripts/thought-walk.mjs';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

// A fake model: it answers each kind of prompt from the script given, logs every prompt, and ends the game at
// the world's answer number given.
const FAKE = `
import { appendFileSync, readFileSync } from 'node:fs';
const prompt = readFileSync(0, 'utf8');
const script = JSON.parse(readFileSync(process.env.SCRIPT, 'utf8'));
appendFileSync(process.env.PROMPTS, JSON.stringify(prompt) + '\\n');
if (prompt.startsWith('You are the world')) {
  const n = Number(readFileSync(process.env.PROMPTS, 'utf8').split('\\n').filter((line) => line.startsWith('"You are the world')).length);
  console.log(script.world + (n === script.endAt ? '\\nEND: win' : '') + (script.undefined ? '\\nUNDEFINED: ' + script.undefined : ''));
} else if (prompt.startsWith('You dream up the world')) {
  console.log(script.dream ?? 'OUTCOME: A quiet shore. | the shore is quiet\\nOUTCOME: A lit tower. | a tower stands lit | the tower stands lit');
} else if (prompt.startsWith('You judge the outcomes')) {
  console.log(script.judge ?? 'PICK: 2\\nHOPE: delayed\\nWHY: a lit tower builds anticipation');
} else if (prompt.startsWith('A player in a video game stands at')) {
  console.log('TARGET: ' + script.target + '\\nKIND: ' + script.kind);
} else if (prompt.startsWith('You keep the ongoing rules')) {
  console.log(script.passing ?? 'SET: none');
} else if (prompt.startsWith('You are the rules')) {
  console.log(script.rules);
} else if (prompt.startsWith('A player of a video game wants to know')) {
  console.log('AIM: ' + (script.aim ?? 'no'));
} else if (prompt.includes('Which question do you most want to chase right now? It can differ')) {
  console.log('QUESTION: ' + (script.chase ?? script.question));
} else if (prompt.includes('matters most for what you are trying to do')) {
  const asked = readFileSync(process.env.PROMPTS, 'utf8').split('\\n').filter((line) => line.includes('matters most for what you are trying to do')).length;
  const matters = script.mattersAt === undefined || script.mattersAt === asked ? script.matters ?? 'none' : 'none';
  console.log('MATTERS: ' + matters + '\\nQUESTION: ' + script.question + (script.settled ? '\\nSETTLED: ' + script.settled : ''));
} else if (prompt.includes('What could you do')) {
  const n = readFileSync(process.env.PROMPTS, 'utf8').split('\\n').filter((line) => line.includes('What could you do')).length;
  const options = script.swapAt !== undefined && n >= script.swapAt ? script.swapped : script.options;
  console.log(options.map((option) => 'OPTION: ' + option).join('\\n'));
} else if (prompt.includes('Which one do you do')) {
  console.log('ACTION: 1' + '\\nEXPECT: ' + script.expect + '\\nCONCERN: ' + script.concern);
} else {
  const n = Number(readFileSync(process.env.PROMPTS, 'utf8').split('\\n').filter((line) => line.startsWith('"You play') && line.includes('You did:')).length);
  console.log('LEARNED: ' + (script.learned?.[n - 1] ?? 'fact ' + n) + '\\n' + script.read.map((question) => 'NEW: ' + question + ' ' + n).join('\\n') + (script.answer ? '\\nANSWERED: 1' : '') + '\\nFEEL: ' + script.feel + '\\nSURPRISE: ' + script.surprise + (prompt.includes('HOPE:') ? '\\nHOPE: ' + (script.hope ?? 'a ship comes home') + ' ' + n : '') + (prompt.includes('BELIEF:') ? '\\nBELIEF: the clock runs on its own ' + n + '\\nBELIEF: "a second belief"\\nBELIEF: a third belief' : ''));
}
`;

const SCRIPT = { world: 'You see a beach and a path.', endAt: 4, question: 'what time is it?', options: ['look at the HUD', 'look at the sky'], expect: 'a clock', concern: 'none', read: ['where is the harbor?'], feel: 'calm', surprise: 'no' };

// Runs a walk with the fake model on a one-line design, and returns the result, the trace and the prompts.
function walk(script = SCRIPT, ...args) {
  return walkWith({}, script, ...args);
}

// Runs a walk as walk does, with the files given written into the project first.
function walkWith(files, script, ...args) {
  project = new Project();
  for (const [path, text] of Object.entries(files)) {
    project.write(path, text);
  }
  project.write('fake-model.mjs', FAKE).write('script.json', JSON.stringify(script)).write('design.md', '# Last Ferry\n\nA beach and a path.\n');
  const model = `SCRIPT=${join(project.root, 'script.json')} PROMPTS=${join(project.root, 'prompts.log')} ${process.execPath} ${join(project.root, 'fake-model.mjs')}`;
  const result = project.run('thought-walk.mjs', '--design', 'design.md', '--model', model, '--trace', 'walk.jsonl', ...args);
  const read = (file) => {
    try {
      return readFileSync(join(project.root, file), 'utf8');
    } catch {
      return '';
    }
  };
  return {
    ...result,
    trace: read('walk.jsonl').split('\n').filter(Boolean).map((line) => JSON.parse(line)),
    prompts: read('prompts.log').split('\n').filter(Boolean).map((line) => JSON.parse(line)),
  };
}

const GRAPH = {
  start: 'beach',
  nodes: [
    { id: 'beach', name: 'the beach', is: 'Sand and a path north.', at: null, leads: ['fork'], anywhere: false, from: null, does: [], source: 'beach' },
    { id: 'fork', name: 'the fork', is: 'A fork in the forest.', at: null, leads: ['beach'], anywhere: false, from: null, does: [], source: 'fork' },
    { id: 'axe', name: 'the axe', is: 'An axe in a stump.', at: 'fork', leads: [], anywhere: false, from: null, does: ['Chopping a tree takes five seconds and gives a plank.'], source: 'axe' },
    { id: 'goal', name: 'the goal line', is: 'Reach the harbor before eight.', at: null, leads: [], anywhere: true, from: null, does: [], source: 'goal' },
    { id: 'phone', name: 'the phone', is: 'A message from the ferry office.', at: null, leads: [], anywhere: true, from: 'fork', does: [], source: 'phone' },
  ],
};

// Runs a walk on a world graph in place of the design.
function walkGraph(script, graph = GRAPH, ...args) {
  project = new Project();
  project.write('fake-model.mjs', FAKE).write('script.json', JSON.stringify({ ...SCRIPT, ...script })).write('graph.json', JSON.stringify(graph));
  const model = `SCRIPT=${join(project.root, 'script.json')} PROMPTS=${join(project.root, 'prompts.log')} ${process.execPath} ${join(project.root, 'fake-model.mjs')}`;
  const result = project.run('thought-walk.mjs', '--world', 'graph.json', '--model', model, '--trace', 'walk.jsonl', '--steps', '3', ...args);
  const read = (file) => {
    try {
      return readFileSync(join(project.root, file), 'utf8');
    } catch {
      return '';
    }
  };
  return {
    ...result,
    trace: read('walk.jsonl').split('\n').filter(Boolean).map((line) => JSON.parse(line)),
    prompts: read('prompts.log').split('\n').filter(Boolean).map((line) => JSON.parse(line)),
  };
}

test('on a world graph, the start and a look are read from the graph, and no model plays the world', () => {
  const { status, output, trace, prompts } = walkGraph({ target: '3', kind: 'look' });
  assert.equal(status, 0, output);
  assert.equal(trace[0].result, 'Sand and a path north. Paths lead to the fork. On screen and at hand: the goal line.');
  assert.equal(trace[1].result, 'Reach the harbor before eight.');
  assert.equal(trace[1].target, 'goal');
  assert.ok(!prompts.some((prompt) => prompt.startsWith('You are the world')));
});

test('on a world graph, an action on nothing within reach finds nothing, and names the place the player stands at', () => {
  const { trace } = walkGraph({ target: 'none', kind: 'look' });
  assert.equal(trace[1].result, 'Nothing like that is within reach at the beach.');
  assert.equal(trace[1].target, null);
});

test('on a world graph, a move goes where the place leads, and brings in reach what comes to hand there', () => {
  const { trace, prompts } = walkGraph({ target: '2', kind: 'go' });
  assert.equal(trace[1].result, 'A fork in the forest. You see the axe. Paths lead to the beach.');
  const routes = prompts.filter((prompt) => prompt.startsWith('A player in a video game stands at'));
  assert.match(routes[0], /stands at the beach/);
  assert.ok(!routes[0].includes('the phone'));
  assert.match(routes[1], /stands at the fork[\s\S]*the phone/);
});

test('on a world graph, a move toward a thing no path leads to looks at it, and the player stays where it stands', () => {
  const { trace, prompts } = walkGraph({ target: '3', kind: 'go' });
  assert.equal(trace[1].result, 'Reach the harbor before eight.');
  const routes = prompts.filter((prompt) => prompt.startsWith('A player in a video game stands at'));
  assert.match(routes[1], /stands at the beach/);
});

test('on a world graph, a use of a thing with no rules leaves a part of the design open', () => {
  const { trace } = walkGraph({ target: '1', kind: 'use' });
  assert.equal(trace[1].result, 'Nothing happens.');
  assert.deepEqual(trace[1].undefined, ['what happens when the player does "look at the HUD" to the beach']);
});

test('on a world graph, a use of a thing with rules is played from its rules alone, and can end the game', () => {
  const graph = { ...GRAPH, nodes: GRAPH.nodes.map((each) => (each.id === 'axe' ? { ...each, at: 'beach' } : each)) };
  const { trace, prompts } = walkGraph({ target: '2', kind: 'use', rules: 'A tree falls and leaves a plank.\nEND: win' }, graph);
  assert.equal(trace[1].result, 'A tree falls and leaves a plank.');
  assert.equal(trace[1].end, 'win');
  const rules = prompts.find((prompt) => prompt.startsWith('You are the rules'));
  assert.match(rules, /Chopping a tree takes five seconds/);
  assert.ok(!rules.includes('the phone'));
});

const TIMED = {
  ...GRAPH,
  nodes: [
    ...GRAPH.nodes,
    { id: 'clock', name: 'the clock', is: 'A clock on the HUD.', at: null, leads: [], anywhere: true, from: null, state: { time: '14:00' }, each: ['The time advances five minutes a step.'], does: [], source: 'clock' },
  ],
};

test('on a world graph, a look shows the values a node holds, and the ongoing rules change them after every step', () => {
  const { trace, prompts } = walkGraph({ target: '4', kind: 'look', passing: 'SET: clock.time = 14:05\nSET: clock.weather = rain\nSET: moon.phase = full' }, TIMED);
  assert.equal(trace[1].result, 'A clock on the HUD. time: 14:00.');
  assert.deepEqual(trace[1].set, ['clock.time = 14:05']);
  assert.equal(trace[2].result, 'A clock on the HUD. time: 14:05.');
  assert.match(prompts.find((prompt) => prompt.startsWith('You keep the ongoing rules')), /clock: The time advances five minutes a step\.[\s\S]*clock\.time = 14:00/);
});

test('on a world graph, a use changes only a value within reach that the graph holds', () => {
  const graph = { ...TIMED, nodes: TIMED.nodes.map((each) => (each.id === 'axe' ? { ...each, at: 'beach' } : each)) };
  const { trace } = walkGraph({ target: '2', kind: 'use', rules: 'A tree falls.\nSET: clock.time = 15:00\nSET: axe.sharp = no' }, graph);
  assert.equal(trace[1].result, 'A tree falls.');
  assert.deepEqual(trace[1].set, ['clock.time = 15:00']);
});

test('a walk given both a design and a world graph, or a graph with no start, refuses with exit 2', () => {
  assert.equal(walkGraph({ target: '1', kind: 'look' }, GRAPH, '--design', 'graph.json').status, 2);
  assert.equal(walkGraph({ target: '1', kind: 'look' }, { ...GRAPH, start: 'harbor' }).status, 2);
});

test('the walk starts the game, writes a line per step, and ends at the game\'s end', () => {
  const { status, trace, output } = walk();
  assert.equal(status, 0, output);
  assert.equal(trace.length, 4);
  assert.equal(trace[0].action, 'start the game');
  assert.equal(trace[1].question, 'what time is it?');
  assert.equal(trace[1].action, 'look at the HUD');
  assert.equal(trace.at(-1).end, 'win');
  assert.match(output, /ended at the game's end, a win/);
});

test('every brief is fresh, built from the memory code holds: a fact learned earlier stands in a later question\'s prompt', () => {
  const { prompts } = walk();
  const asks = prompts.filter((prompt) => prompt.includes('matters most for what you are trying to do'));
  assert.match(asks.at(-1), /Facts you know:\n- fact 1\n- fact 2/);
  assert.doesNotMatch(asks[0], /fact 2/);
});

test('the questions on the mind stay under the cap, and the one touched least recently is forgotten', () => {
  const { trace } = walk({ ...SCRIPT, read: ['one', 'two'], endAt: 5 }, '--cap', '3');
  assert.ok(trace.every((line) => line.open.length <= 3));
  const forgotten = trace.flatMap((line) => line.forgotten);
  assert.ok(forgotten.length > 0);
  assert.equal(forgotten[0], 'one 1');
});

test('a step that chases something other than what matters most is distracted', () => {
  const { trace } = walk({ ...SCRIPT, matters: '1' });
  assert.equal(trace[1].matters, 'where is the harbor? 1');
  assert.equal(trace[1].distracted, true);
  assert.equal(trace[0].distracted, false);
});

test('a step that chases another question by an action on the way to what matters most is not distracted', () => {
  const { trace, prompts } = walk({ ...SCRIPT, matters: '1', aim: 'yes' });
  assert.equal(trace[1].serves, 'where is the harbor? 1');
  assert.equal(trace[1].distracted, false);
  assert.ok(prompts.some((prompt) => prompt.includes('wants to know: where is the harbor? 1') && prompt.includes('AIM:')));
});

test('a question named as mattering most is kept past the cap, outlasts the asides of the two steps its stakes buy, and is dropped once it is left alone', () => {
  const kept = walk({ ...SCRIPT, read: ['one', 'two'], matters: '1', question: '1', endAt: 4 }, '--cap', '2').trace;
  assert.ok(kept.every((line) => line.dropped.length === 0));
  const left = walk({ ...SCRIPT, read: ['one', 'two'], matters: '1', mattersAt: 1, endAt: 5 }, '--cap', '2').trace;
  assert.equal(left[1].matters, 'one 1');
  assert.deepEqual(left.flatMap((line) => line.dropped), ['one 1']);
  assert.deepEqual(left.find((line) => line.dropped.length > 0).step, 5);
});

test('the world\'s undefined parts, the concern, the feeling and the surprise land in the trace', () => {
  const { trace } = walk({ ...SCRIPT, undefined: 'what the pause menu shows', concern: 'E might hit him', feel: 'scared, twenty of them', surprise: 'yes' });
  assert.equal(trace[1].feel, 'scared, twenty of them');
  assert.deepEqual(trace[1].undefined, ['what the pause menu shows']);
  assert.equal(trace[1].concern, 'E might hit him');
  assert.equal(trace[1].surprise, true);
});

test('a reply points by number: the pick names an option, and an answer closes the first question on the mind', () => {
  const { trace } = walk({ ...SCRIPT, options: ['look at the sky', 'look at the HUD'], answer: true });
  assert.equal(trace[1].action, 'look at the sky');
  assert.deepEqual(trace[1].answered, ['where is the harbor? 1']);
  assert.ok(!trace[1].open.includes('where is the harbor? 1'));
});

test('a concern of none is no concern, and the step limit ends the walk', () => {
  const { trace, output } = walk({ ...SCRIPT, endAt: 99 }, '--steps', '3');
  assert.equal(trace.length, 3);
  assert.equal(trace[1].concern, null);
  assert.match(output, /ended at the step limit of 3/);
});

test('a player with no option left stops the walk, and the line names why', () => {
  const { trace, output } = walk({ ...SCRIPT, options: [] });
  assert.deepEqual(trace.at(-1), { step: 2, question: 'what time is it?', done: 'no option left', open: ['where is the harbor? 1'] });
  assert.match(output, /ended at no option left/);
});

test('bad arguments refuse with the usage, and a failing model command stops the walk', () => {
  project = new Project();
  project.write('design.md', '# A\n');
  assert.equal(project.run('thought-walk.mjs', '--design', 'design.md', '--trace', 'walk.jsonl').status, 2);
  assert.equal(project.run('thought-walk.mjs', '--design', 'design.md', '--model', 'false', '--trace', 'walk.jsonl', '--cap', '0').status, 2);
  assert.equal(project.run('thought-walk.mjs', '--design', 'design.md', '--model', 'false', '--trace', 'walk.jsonl').status, 1);
});

test('a fact\'s strength is the log of the sum of its uses, each fading as the square root of its age in steps', () => {
  assert.equal(strength({ uses: [1] }, 1), 0);
  assert.equal(strength({ uses: [1, 1] }, 1), Math.log(2));
  assert.equal(strength({ uses: [1] }, 4), Math.log(0.5));
  assert.ok(strength({ uses: [1, 3] }, 4) > strength({ uses: [1] }, 4));
  assert.deepEqual(learnedAt('a path runs north', 3, 2), { text: 'a path runs north', step: 3, touched: 3, uses: [3, 3] });
  assert.deepEqual(learnedAt('the path runs north', 6, 1, { text: 'a path runs north', step: 3, touched: 3, uses: [3, 3] }), { text: 'a path runs north', step: 3, touched: 6, uses: [3, 3, 6] });
});

test('a fact that shares two words with what matters most is touched and used at the step, and one that shares fewer is left alone', () => {
  const facts = [{ text: 'the ferry leaves at dusk', step: 1, touched: 1, uses: [1] }, { text: 'gulls cry over the ferry', step: 2, touched: 2, uses: [2] }];
  assert.deepEqual(tied(facts, 'when does the ferry leave?', 5), [{ text: 'the ferry leaves at dusk', step: 1, touched: 5, uses: [1, 5] }, facts[1]]);
});

test('past the facts cap, the weakest fact moves to long-term memory, and one used more stays longer', () => {
  const fact = (text, touched, weight = 1) => ({ text, step: touched, touched, uses: Array(weight).fill(touched) });
  const plain = settle([fact('sand is warm', 1), fact('gulls cry', 2)], [fact('a path runs north', 3)], 2);
  assert.deepEqual(plain.stored.map((each) => each.text), ['sand is warm']);
  const heavy = settle([fact('the ferry leaves at dusk', 1, 2), fact('gulls cry', 2)], [fact('a path runs north', 3)], 2);
  assert.deepEqual(heavy.stored.map((each) => each.text), ['gulls cry']);
  assert.equal(settle([fact('gulls cry', 1)], [fact('Gulls cry', 5)], 2).short.length, 1);
});

test('recall brings back the long-term facts that share words with the cue, never a common word alone', () => {
  const fact = (text, touched) => ({ text, step: touched, touched, uses: [touched] });
  const long = [fact('the ferry leaves at dusk', 1), fact('the sand is warm', 2), fact('ferries are blue', 3), fact('the harbor ferry leaves late', 4)];
  assert.deepEqual(recall(long, 'when does the ferry leave?').map((each) => each.text), ['the harbor ferry leaves late', 'the ferry leaves at dusk', 'ferries are blue']);
  assert.deepEqual(recall(long, 'what is this?'), []);
  assert.deepEqual([...words('The Ferries leave at the glass harbor, reaching it')], ['ferry', 'leave', 'glass', 'harbor', 'reach']);
});

test('a walk keeps the facts on the mind under their cap, stores the rest, and recalls one a question needs', () => {
  const script = { ...SCRIPT, endAt: 9, question: 'when does the ferry leave?', learned: ['the ferry leaves at dusk', 'sand is warm', 'gulls cry', 'shells lie around'] };
  const { status, output, trace, prompts } = walk(script, '--facts', '2', '--steps', '4');
  assert.equal(status, 0, output);
  assert.deepEqual(trace[2].stored, ['the ferry leaves at dusk']);
  assert.deepEqual(trace[3].recalled, ['the ferry leaves at dusk']);
  assert.deepEqual(trace[2].mind, ['sand is warm', 'gulls cry']);
  assert.ok(trace.every((line) => line.mind.length <= 2));
  const asks = prompts.filter((prompt) => prompt.includes('matters most for what you are trying to do'));
  assert.ok(asks[1].includes('the ferry leaves at dusk'));
  assert.ok(asks[2].includes('the ferry leaves at dusk'));
  assert.ok(!asks[2].includes('- sand is warm'));
});

test('a fact touched at the latest step stays on the mind, however strong the others', () => {
  const fact = (text, touched, weight = 1) => ({ text, step: touched, touched, uses: Array(weight).fill(touched) });
  const held = [fact('the ferry leaves at dusk', 1, 3), fact('the bridge lies broken', 2, 3)];
  const { short, stored } = settle(held, [fact('gulls circle the rocks', 4)], 2);
  assert.deepEqual(stored.map((each) => each.text), ['the ferry leaves at dusk']);
  assert.ok(short.some((each) => each.text === 'gulls circle the rocks'));
});

test('a fact that says the same as a known one touches it, never adds a copy', () => {
  assert.ok(similar('Beach extends south with tall rocks and tide pools.', 'The southern beach extends quite far, with multiple tide pools among rocks.'));
  assert.ok(!similar('The ferry departs at 20:00, matching my deadline to reach Kelp Harbor.', 'Must reach Kelp Harbor by 20:00; currently 14:00, so six hours remain.'));
  assert.ok(!similar('fact 1', 'fact 2'));
  const fact = (text, touched) => ({ text, step: touched, touched, uses: [touched] });
  const { short } = settle([fact('sand lies warm on the beach', 1)], [fact('the beach sand lies warm', 4)], 3);
  assert.deepEqual(short, [{ text: 'sand lies warm on the beach', step: 1, touched: 4, uses: [1, 4] }]);
});

test('a learned fact that says the same as a long-term one brings that one back onto the mind', () => {
  const script = { ...SCRIPT, endAt: 9, learned: ['the ferry leaves at dusk', 'sand is warm', 'gulls cry', 'the ferry leaves at dusk today'] };
  const { status, output, trace, prompts } = walk(script, '--facts', '2', '--steps', '5');
  assert.equal(status, 0, output);
  assert.deepEqual(trace[2].stored, ['the ferry leaves at dusk']);
  const asks = prompts.filter((prompt) => prompt.includes('matters most for what you are trying to do'));
  assert.ok(asks[3].includes('- the ferry leaves at dusk\n'));
  assert.ok(!asks[3].includes('dusk today'));
});

test('a question a known fact already answers closes, and one the player still chases stays', () => {
  const { status, output, trace, prompts } = walk({ ...SCRIPT, endAt: 9, settled: '1' }, '--steps', '3');
  assert.equal(status, 0, output);
  assert.deepEqual(trace[1].settled, ['where is the harbor? 1']);
  assert.ok(!trace[1].open.includes('where is the harbor? 1'));
  assert.deepEqual(trace[2].settled, []);
  assert.ok(trace[2].open.includes('what time is it?'));
  assert.match(prompts.find((prompt) => prompt.includes('matters most for what you are trying to do')), /SETTLED: <the number of a question on your mind that a fact you know already answers, or none>/);
});

test('a fact that serves what matters most stays on the mind past a fresher one', () => {
  const script = { ...SCRIPT, endAt: 9, matters: '1', read: ['where does the harbor ferry leave?'], learned: ['the harbor ferry leaves at dusk', 'sand is warm', 'gulls cry'] };
  const { status, output, trace } = walk(script, '--facts', '2', '--steps', '3');
  assert.equal(status, 0, output);
  assert.deepEqual(trace[2].stored, ['sand is warm']);
  const { trace: untied } = walk({ ...script, matters: undefined }, '--facts', '2', '--steps', '3');
  assert.deepEqual(untied[2].stored, ['the harbor ferry leaves at dusk']);
});

test('the world from the design moves a player along a way of open length to the next place it names', () => {
  const { prompts } = walk({ ...SCRIPT, endAt: 2 });
  assert.match(prompts.find((prompt) => prompt.startsWith('You are the world')), /A move along a way toward the next place the description names arrives there, when the description leaves the distance open/);
});

test('a recalled fact is touched at its step and used once more, so it grows stronger', () => {
  const long = [{ text: 'the ferry leaves at dusk', step: 1, touched: 1, uses: [1] }, { text: 'the ferry office is shut', step: 2, touched: 2, uses: [2, 2] }];
  const back = recalledAt(long, 'when does the ferry leave?', 4);
  assert.deepEqual(back.map(({ text, touched, uses }) => [text, touched, uses]), [['the ferry leaves at dusk', 4, [1, 4]], ['the ferry office is shut', 4, [2, 2, 4]]]);
  assert.ok(strength(back[0], 4) > strength(long[0], 4));
});

test('a move that works alike twice becomes a confirmed skill, and one win, a move that surprised or answered nothing, is no skill', () => {
  const once = learn([], 'chop one pine tree', 'The tree falls, and the goal line reads 1 of 12 planks.', true);
  assert.deepEqual(once, [{ action: 'chop one pine tree', result: 'The tree falls, and the goal line reads 1 of 12 planks.', wins: 1 }]);
  assert.equal(skilled(once, 'chop one pine tree', ['chop another pine tree']), undefined);
  const twice = learn(once, 'Chop another pine tree with the axe', 'The tree falls, and the goal line reads 2 of 12 planks.', true);
  assert.equal(twice[0].wins, 2);
  assert.deepEqual(learn(once, 'chop another pine tree', 'The tree falls, and the goal line reads 2 of 12 planks.', false), once);
  assert.equal(learn(once, 'walk to the shed', 'A padlock holds the door shut.', true).length, 2);
  assert.equal(learn(once, 'chop another pine tree', 'A padlock holds the door shut.', true).length, 2);
});

test('a confirmed skill runs as a habit only to continue its move, with an option that makes it', () => {
  assert.ok(alike('Chop the remaining eight trees', 'chop one pine tree'));
  assert.ok(!alike('Inspect one of the tree stumps', 'chop one pine tree'));
  assert.ok(!alike('Look up into one of the nearby pine trees', 'chop one pine tree'));
  assert.ok(!alike('chop', 'chop'));
  const skills = [{ action: 'chop one pine tree', result: 'The tree falls.', wins: 2 }];
  assert.equal(skilled(skills, 'chop one pine tree', ['inspect one of the tree stumps']), undefined);
  const habit = skilled(skills, 'Chop the next pine tree', ['walk to the raft', 'chop another pine tree']);
  assert.equal(habit.action, 'chop one pine tree');
  assert.equal(habit.option, 'chop another pine tree');
  assert.equal(skilled(skills, 'walk to the raft', ['chop another pine tree']), undefined);
  assert.equal(skilled(skills, 'chop one pine tree', ['walk to the raft']), undefined);
  assert.equal(skilled([{ ...skills[0], wins: 1 }], 'chop one pine tree', ['chop another pine tree']), undefined);
  assert.equal(skilled(skills, null, ['chop another pine tree']), undefined);
});

test('a habit that missed loses a win, and a habit that held wins nothing, so a habit never feeds itself', () => {
  const skills = [{ action: 'chop one pine tree', result: 'The tree falls.', wins: 2 }];
  assert.equal(learn(skills, 'chop another pine tree', 'Every pine is a stump, and nothing falls.', false, skills[0], true)[0].wins, 1);
  assert.deepEqual(learn(skills, 'chop another pine tree', 'The tree falls.', true, skills[0], false), skills);
});

test('a habit runs the option that continues its move with no pick, and the trace names the skill and whether it missed', () => {
  const { status, output, trace, prompts } = walk({ ...SCRIPT, endAt: 9, read: [], answer: true }, '--steps', '6');
  assert.equal(status, 0, output);
  const habits = trace.map((line) => line.skill);
  // The fake answers at steps 3 and 5, so the skill is confirmed after step 5, and step 6 continues it.
  assert.deepEqual(habits, [null, null, null, null, null, 'look at the HUD']);
  assert.equal(trace[5].action, 'look at the HUD');
  assert.deepEqual(trace[5].options, ['look at the HUD', 'look at the sky']);
  assert.equal(trace[5].missed, false);
  assert.equal(trace[4].missed, false);
  assert.equal(prompts.filter((prompt) => prompt.includes('What could you do')).length, 5);
  assert.equal(prompts.filter((prompt) => prompt.includes('Which one do you do')).length, 4);
});

test('frustration builds on each unanswered try, fades, and halves at an answer, and tries that find something new are never given up', () => {
  let state = {};
  const levels = [];
  for (const question of ['where is the raft?', 'Where is the raft?', 'where is that raft?', 'where can the raft be?']) {
    const felt = struggle(state, question, [], `a new place ${levels.length}`);
    levels.push(felt.frustration);
    state = { ...state, ...felt, results: [...(state.results ?? []), `a new place ${levels.length}`] };
    assert.deepEqual(felt.gaveUp, []);
  }
  assert.deepEqual(levels, [1, 1.7, 2.2, 2.5]);
  assert.equal(struggle({ frustration: 2.2 }, 'where is the raft?', ['where is the raft?'], 'a raft').frustration, 0.8);
});

test('four tries at related questions that the world answers with nothing new give the thing up, answered or not', () => {
  assert.ok(related('what treasure lies inside the locked shed?', 'can the axe break open the locked shed door?'));
  assert.ok(!similar('what treasure lies inside the locked shed?', 'can the axe break open the locked shed door?'));
  assert.ok(!related('where is Kelp Harbor?', 'where is the raft?'));
  let state = { results: ['A wooden shed stands behind the trees, its door locked with a padlock.'] };
  const questions = ['what treasure lies inside the locked shed?', 'can the axe break open the locked shed door?', 'where would the key for the locked shed padlock be hidden?', 'how can I get through the locked shed door quickly?'];
  questions.forEach((question, index) => {
    const felt = struggle(state, question, index % 2 === 0 ? [question] : [], 'A wooden shed stands behind the trees, its door locked with a padlock.');
    state = { ...state, ...felt, results: [...state.results, 'A wooden shed stands behind the trees, its door locked with a padlock.'] };
    assert.deepEqual(felt.gaveUp, index < 3 ? [] : ['what treasure lies inside the locked shed?']);
  });
  assert.deepEqual(state.tries, []);
  const fresh = struggle({ tries: [{ question: 'where is the raft?', count: 3 }], results: ['sand'] }, 'what time is it?', ['Where is the raft?'], 'a raft at the river');
  assert.deepEqual(fresh.tries, []);
  const stale = struggle({ tries: [{ question: 'where is the raft?', count: 3 }], results: ['a raft at the river'] }, 'what time is it?', ['Where is the raft?'], 'a raft at the river');
  assert.deepEqual(stale.tries, [{ question: 'where is the raft?', count: 3 }, { question: 'what time is it?', count: 1 }]);
});

test('boredom builds on a result alike to an earlier one, and a strong feeling is told to the player', () => {
  assert.equal(struggle({ results: ['The path runs north through the trees.'], boredom: 1 }, null, [], 'The path runs on north through trees.').boredom, 1.7);
  assert.equal(struggle({ results: ['The path runs north.'], boredom: 1 }, null, [], 'A phone rings.').boredom, 0.7);
  assert.deepEqual(moods({ frustration: 1.4, boredom: 1.5 }), ['bored, since what you see keeps repeating']);
  assert.equal(moods({ frustration: 1.7 }).length, 1);
});

test('a walk of failed tries grows frustrated and bored, tells the player, and gives the question up at its fourth try', () => {
  const { status, output, trace, prompts } = walk({ ...SCRIPT, endAt: 9, read: [] }, '--steps', '5');
  assert.equal(status, 0, output);
  assert.deepEqual(trace.map((line) => line.frustration), [0, 1, 1.7, 2.2, 2.5]);
  assert.deepEqual(trace.map((line) => line.boredom), [0, 1, 1.7, 2.2, 2.5]);
  assert.deepEqual(trace[4].gaveUp, ['what time is it?']);
  assert.ok(!trace[4].open.includes('what time is it?'));
  const asks = prompts.filter((prompt) => prompt.includes('matters most for what you are trying to do'));
  assert.ok(!asks[1].includes('How the struggle leaves you'));
  assert.match(asks[2], /How the struggle leaves you: frustrated, since your recent tries answered nothing, and bored, since what you see keeps repeating\./);
});

const EXPLORER = '# The Explorer\n\nA player who chases what lies past the next hill.\n\n## Kind Of Play\n\n- [Make-Believe](../gamedev/game-flavors-kind-of-play.md#make-believe)\n\n## World Structure\n\n- Open World\n';

test('a persona reads its name from its title, and each pick with the layer heading above it, a link kept as its text', () => {
  assert.deepEqual(persona(EXPLORER), { name: 'The Explorer', picks: ['Make-Believe (Kind Of Play)', 'Open World (World Structure)'] });
});

// Runs a three-step walk as the persona given.
const walkAs = (text, script = SCRIPT) => walkWith({ 'persona.md': text }, script, '--steps', '3', '--persona', 'persona.md');

test('a persona reaches only a call of its own that picks what to chase, after what matters is named, and every line names it', () => {
  const plain = walk(SCRIPT, '--steps', '3');
  assert.ok(plain.prompts.every((prompt) => !prompt.includes('Your taste')));
  assert.ok(plain.trace.every((line) => line.persona === null));
  project.remove();
  const result = walkAs(EXPLORER, { ...SCRIPT, chase: 'can I climb the rocks?' });
  assert.equal(result.status, 0, result.output);
  const tasted = result.prompts.filter((prompt) => prompt.includes('Your taste in games'));
  assert.equal(tasted.length, 2);
  assert.ok(tasted.every((prompt) => prompt.includes('Which question do you most want to chase right now') && prompt.includes('- Open World (World Structure)')));
  assert.equal(result.prompts.filter((prompt) => prompt.includes('Open World')).length, tasted.length);
  assert.ok(result.prompts.filter((prompt) => prompt.includes('matters most for what you are trying to do')).every((prompt) => !prompt.includes('Your taste')));
  assert.deepEqual(result.trace.slice(1).map((line) => line.question), ['can I climb the rocks?', 'can I climb the rocks?']);
  assert.ok(result.trace.every((line) => line.persona === 'The Explorer'));
});

test('a persona with no title, no pick or more than eight picks refuses with exit 2', () => {
  assert.equal(walkAs('- Open World\n').status, 2);
  assert.equal(walkAs('# Nobody\n').status, 2);
  assert.equal(walkAs(`# Everything\n\n${Array.from({ length: 9 }, (_, index) => `- pick ${index}`).join('\n')}\n`).status, 2);
  assert.match(walkAs('# Nobody\n').output, /no persona: give it a title and 1 to 8 flavor picks/);
});

test('whether a step is on the way is judged by a call told only what matters and the action, never the chased question', () => {
  const result = walk({ ...SCRIPT, question: 'can I climb the rocks?', matters: '1', aim: 'no' }, '--steps', '3');
  const judged = result.prompts.filter((prompt) => prompt.startsWith('A player of a video game wants to know'));
  assert.ok(judged.length > 0);
  assert.ok(judged.every((prompt) => prompt.includes('wants to know: where is the harbor? 1') && prompt.includes('does: look at the HUD') && !prompt.includes('rocks') && !prompt.includes('a clock')));
  assert.equal(result.trace[1].distracted, true);
  assert.ok(result.prompts.filter((prompt) => prompt.includes('Which one do you do')).every((prompt) => !prompt.includes('AIM')));
});

test('a step is one action done once: the options ask for no batch, and the world plays only the first of one', () => {
  const { prompts } = walk(SCRIPT, '--steps', '2');
  assert.ok(prompts.filter((prompt) => prompt.includes('What could you do')).every((prompt) => prompt.includes('one action done once, such as one chop, never a batch of repeats')));
  assert.ok(prompts.filter((prompt) => prompt.startsWith('You are the world')).every((prompt) => prompt.includes('An action that asks for many repeats, such as chopping every tree, plays only its first.')));
});

test('a habit runs the option that continues its move wherever the option stands, never the first by default', () => {
  // The fifth options call is step 6, where the skill is confirmed and its move stands second.
  const { trace } = walk({ ...SCRIPT, endAt: 9, read: [], answer: true, swapAt: 5, swapped: ['look at the sky', 'look at the HUD again'] }, '--steps', '6');
  assert.equal(trace[5].skill, 'look at the HUD');
  assert.equal(trace[5].action, 'look at the HUD again');
});

test('a habit step that gives a question up misses, and the habit stops until a deliberate pick wins it back', () => {
  const { trace } = walk({ ...SCRIPT, endAt: 20, read: [], answer: true }, '--steps', '12');
  assert.deepEqual(trace.map((line) => (line.skill === null ? '-' : 'habit')), ['-', '-', '-', '-', '-', 'habit', 'habit', 'habit', 'habit', '-', '-', 'habit']);
  assert.deepEqual(trace[8].gaveUp, ['what time is it?']);
  assert.equal(trace[8].missed, true);
  assert.ok(trace.filter((line) => line.step !== 9).every((line) => line.missed === false));
});

const SEED = '# Lantern Keeper\n\n## Keywords\n\n- a lighthouse\n- a storm\n\n## Limits\n\n- One island\n- No combat\n\n## Flavors\n\n- [Cozy](cozy.md) (Mood)\n\n## Notes\n\n- ignored\n';

// Runs a dream walk with the fake model from a seed, and returns the result, the trace, the prompts and the dreamed design.
function walkDream(script = {}, seedText = SEED, ...args) {
  project = new Project();
  project.write('fake-model.mjs', FAKE).write('script.json', JSON.stringify({ ...SCRIPT, ...script })).write('seed.md', seedText);
  const model = `SCRIPT=${join(project.root, 'script.json')} PROMPTS=${join(project.root, 'prompts.log')} ${process.execPath} ${join(project.root, 'fake-model.mjs')}`;
  const result = project.run('thought-walk.mjs', '--dream', 'seed.md', '--dreamed', 'dreamed.md', '--model', model, '--trace', 'walk.jsonl', '--steps', '3', ...args);
  const read = (file) => {
    try {
      return readFileSync(join(project.root, file), 'utf8');
    } catch {
      return '';
    }
  };
  return {
    ...result,
    trace: read('walk.jsonl').split('\n').filter(Boolean).map((line) => JSON.parse(line)),
    prompts: read('prompts.log').split('\n').filter(Boolean).map((line) => JSON.parse(line)),
    dreamed: read('dreamed.md'),
  };
}

test('a seed reads its name from its title, and its keywords, limits and flavors from the lists under those headings', () => {
  assert.deepEqual(seed(SEED), { name: 'Lantern Keeper', keywords: ['a lighthouse', 'a storm'], limits: ['One island', 'No combat'], flavors: ['Cozy (Mood)'], world: [], ends: [] });
  assert.deepEqual(outcome('A lit tower. | a tower stands lit | '), { result: 'A lit tower.', facts: ['a tower stands lit'] });
});

test('a dream walk answers each action with the outcome the judge picks, and the trace names the outcomes, the pick, the hope and why', () => {
  const { status, output, trace, prompts } = walkDream();
  assert.equal(status, 0, output);
  assert.ok(!prompts.some((prompt) => prompt.startsWith('You are the world')));
  assert.equal(trace[0].result, 'A lit tower.');
  assert.deepEqual(trace[0].dream, { outcomes: ['A quiet shore.', 'A lit tower.'], pick: 2, hope: 'delayed', why: 'a lit tower builds anticipation', added: ['a tower stands lit'], closes: [] });
  assert.match(output, /The dreamed design is dreamed\.md/);
});

test('the facts of a picked outcome join the world in code, a fact that says the same as a known one left out, and the next dream is told them', () => {
  const { trace, prompts, dreamed } = walkDream();
  assert.deepEqual(trace[1].dream.added, []);
  const dreams = prompts.filter((prompt) => prompt.startsWith('You dream up the world'));
  assert.match(dreams[0], /every fact fixed:\n- nothing yet/);
  assert.match(dreams[1], /every fact fixed:\n- a tower stands lit\nNot yet in the world, threads of the seed the game owes the player:\n- a lighthouse\n- a storm\n\n/);
  assert.match(dreams[0], /Limits, never broken:\n- One island\n- No combat/);
  assert.equal(dreamed, '# Lantern Keeper\n\nA draft design dreamed by a thought walk from its seed, and a seed to dream on from.\n\n## Keywords\n\n- a lighthouse\n- a storm\n\n## Limits\n\n- One island\n- No combat\n\n## Flavors\n\n- Cozy (Mood)\n\n## The World\n\n- a tower stands lit\n\n## Open Ends\n\n- a lighthouse, a thread of the seed the world does not hold yet\n- a storm, a thread of the seed the world does not hold yet\n- where is the harbor? 1\n- what time is it?\n- where is the harbor? 2\n- where is the harbor? 3\n');
});

test('a dreaming player names a hope at each reading, and the judge weighs the latest four, never an outcome that breaks a limit', () => {
  const { trace, prompts } = walkDream({}, SEED, '--steps', '6');
  assert.equal(trace[0].hope, 'a ship comes home 1');
  const judges = prompts.filter((prompt) => prompt.startsWith('You judge the outcomes'));
  assert.match(judges[5], /What the player hopes:\n- a ship comes home 2\n- a ship comes home 3\n- a ship comes home 4\n- a ship comes home 5\n/);
  assert.match(judges[0], /Never pick an outcome that breaks a limit/);
  assert.match(judges[0], /Flavors, what kind of entertainment the game is:\n- Cozy \(Mood\)\n/);
  assert.match(prompts.find((prompt) => prompt.startsWith('You dream up the world')), /A fact that runs on its own, such as a fire that must be fed or a night that passes, keeps running while the player acts elsewhere, and every outcome shows where it now stands/);
  assert.match(judges[0], /a run of granted wishes stops landing, while a gap that never closes turns to frustration, so a payoff is due after a run of twists and delays/);
  const { trace: made, prompts: asked } = walk();
  assert.ok(made.every((line) => line.hope === null && line.dream === null));
  assert.ok(!asked.some((prompt) => prompt.includes('HOPE:')));
});

test('a judge whose pick names no outcome takes the first, and a dream with no outcome finds nothing', () => {
  assert.equal(walkDream({ judge: 'PICK: none' }).trace[0].result, 'A quiet shore.');
  const { trace } = walkDream({ dream: 'nothing' });
  assert.equal(trace[0].result, 'Nothing happens.');
  assert.deepEqual(trace[0].dream.outcomes, []);
});

test('a dream walk with no dreamed file, with a design beside it, or a seed with no title or keywords, refuses with exit 2', () => {
  assert.equal(walkDream({}, SEED, '--dreamed', 'dreamed.md', '--design', 'seed.md').status, 2);
  assert.equal(walkDream({}, '# Lantern Keeper\n\n## Limits\n\n- One island\n').status, 2);
  assert.equal(walkDream({}, '## Keywords\n\n- a storm\n').status, 2);
  project = new Project();
  project.write('seed.md', SEED);
  assert.equal(project.run('thought-walk.mjs', '--dream', 'seed.md', '--model', 'true', '--trace', 'walk.jsonl').status, 2);
});

test('a keyword of the seed is owed until a fact of the world holds half its words, and the dream and the judge are told the owed', () => {
  assert.deepEqual(unmet(['a storm coming in', 'a ship lost at sea', 'a lighthouse'], ['The lost ship lies west', 'A storm hits the rocks']), ['a lighthouse']);
  const { prompts } = walkDream({ dream: 'OUTCOME: A storm breaks. | a storm breaks over the island' });
  const dreams = prompts.filter((prompt) => prompt.startsWith('You dream up the world'));
  const judges = prompts.filter((prompt) => prompt.startsWith('You judge the outcomes'));
  assert.match(judges[0], /owes the player:\n1\. a lighthouse\n2\. a storm\n/);
  assert.match(dreams[1], /owes the player:\n- a lighthouse\n\n/);
});

test('the judge is told its latest six kinds of pick, so a run of granted wishes shows', () => {
  const { prompts } = walkDream({ judge: 'PICK: 1\nHOPE: fulfilled\nWHY: pays off' }, SEED, '--steps', '8');
  const judges = prompts.filter((prompt) => prompt.startsWith('You judge the outcomes'));
  assert.doesNotMatch(judges[0], /Your latest picks/);
  assert.match(judges[1], /Your latest picks for the hopes: fulfilled\./);
  assert.match(judges[7], /Your latest picks for the hopes: fulfilled, fulfilled, fulfilled, fulfilled, fulfilled, fulfilled\./);
});

test('a dreamed design is a seed: a dream goes on from its world, owes its open ends until a fact closes one, and writes the ends still open', () => {
  const first = walkDream({}, SEED, '--steps', '1');
  const resumed = first.dreamed.replace('## Open Ends\n\n', '## Open Ends\n\n- who rings the bell at the harbor\n');
  assert.deepEqual(seed(resumed).world, ['a tower stands lit']);
  const { prompts, dreamed } = walkDream({ dream: 'OUTCOME: A bell rings. | a keeper rings the bell at the harbor' }, resumed, '--steps', '2');
  const dreams = prompts.filter((prompt) => prompt.startsWith('You dream up the world'));
  assert.match(dreams[0], /every fact fixed:\n- a tower stands lit\nNot yet in the world, threads of the seed the game owes the player:\n- a lighthouse\n- a storm\n- who rings the bell at the harbor\n/);
  assert.doesNotMatch(dreams[1], /who rings the bell/);
  assert.match(dreamed, /## The World\n\n- a tower stands lit\n- a keeper rings the bell at the harbor\n/);
  assert.doesNotMatch(dreamed, /who rings the bell/);
  assert.equal((dreamed.match(/a storm, a thread of the seed/g) ?? []).length, 1);
});

test('the judge names the owed threads its pick closes by number with the words of the outcome that answer each, a thread it closes is owed no more though no fact holds half its words, and a closing whose words the outcome lacks closes nothing', () => {
  const { trace, prompts, dreamed } = walkDream({ judge: 'PICK: 2\nHOPE: delayed\nWHY: w\nCLOSES: 1 | a dragon lands\nCLOSES: 2\nCLOSES: 2 | a lit tower\nCLOSES: 2 | the tower stands lit\nCLOSES: 9 | a lit tower' }, SEED, '--steps', '2');
  const judges = prompts.filter((prompt) => prompt.startsWith('You judge the outcomes'));
  const dreams = prompts.filter((prompt) => prompt.startsWith('You dream up the world'));
  assert.match(judges[0], /a CLOSES line for each owed thread the picked outcome answers in full, if any, never one it answers in part or only hints at:[\s\S]*\nCLOSES: <the number of an owed thread the picked outcome answers> \| <the words of the outcome that answer it, copied word for word>$/);
  assert.deepEqual(trace[0].dream.closes, [{ thread: 'a storm', by: 'a lit tower' }]);
  assert.deepEqual(trace[1].dream.closes, []);
  assert.match(dreams[1], /owes the player:\n- a lighthouse\n\n/);
  assert.match(judges[1], /owes the player:\n1\. a lighthouse\nYour latest picks/);
  assert.doesNotMatch(dreamed, /a storm, a thread/);
  assert.match(dreamed, /- a lighthouse, a thread of the seed the world does not hold yet\n/);
  const none = walkDream({ judge: 'PICK: 2\nHOPE: delayed\nWHY: w', dream: 'OUTCOME: A storm and a lighthouse. | a storm hits the lighthouse' }, SEED, '--steps', '2');
  assert.doesNotMatch(none.prompts.filter((prompt) => prompt.startsWith('You judge the outcomes'))[1], /CLOSES/);
});

test('past the cap a question that mattered most outlasts fresher asides by two steps for each step it mattered, up to three steps', () => {
  const used = { goal: 2, 'aside 1': 3, 'aside 2': 4, 'aside 3': 5 };
  const open = ['goal', 'aside 1', 'aside 2', 'aside 3'];
  assert.deepEqual(remember(open, ['aside 4'], 4, used, 6).forgotten, ['goal']);
  assert.deepEqual(remember(open, ['aside 4'], 4, used, 6, { goal: 2 }).forgotten, ['aside 1']);
  const late = { goal: 0, 'aside 1': 7, 'aside 2': 7, 'aside 3': 7 };
  assert.deepEqual(remember(open, ['aside 4'], 4, late, 8, { goal: 5 }).forgotten, ['goal']);
  assert.deepEqual(remember(open, ['aside 4'], 4, late, 8, { goal: 4 }).forgotten, ['goal']);
});

test('every fifth step the player names at most two beliefs about how the game works, unquoted, held on the mind as facts and kept apart in the trace', () => {
  const { trace, prompts } = walk({ ...SCRIPT, endAt: 20 }, '--steps', '6');
  const reads = prompts.filter((prompt) => prompt.includes('You perceive:'));
  assert.ok(reads[4].includes('BELIEF: <what you now believe about how this game works, from all you know, in at most 15 words, at most 2>'));
  assert.ok(reads.filter((prompt, index) => index !== 4).every((prompt) => !prompt.includes('BELIEF:')));
  assert.deepEqual(trace[4].beliefs, ['the clock runs on its own 5', 'a second belief']);
  assert.ok(trace.filter((line) => line.step !== 5).every((line) => line.beliefs.length === 0));
  assert.ok(!trace[4].learned.includes('a second belief'));
  assert.ok(trace[4].mind.includes('the clock runs on its own 5'));
});
