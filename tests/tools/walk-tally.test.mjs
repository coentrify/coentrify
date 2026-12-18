// The cases of the Walk Tally spec, run against the base script.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { Project } from './project.mjs';
import { withEnds } from '../../tools/scripts/walk-tally.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const step = (number, fields) => ({ step: number, question: 'what time is it?', action: 'look at the HUD', expect: 'a clock', concern: null, result: 'a minimap and a health bar', undefined: [], surprise: false, open: [], forgotten: [], end: null, ...fields });

// Runs the tally on a trace of the steps given, each a line, or each line as given when it is a string.
function walk(steps, ...args) {
  project = new Project();
  project.write('docs/records/walks/walk.jsonl', `${steps.map((line) => (typeof line === 'string' ? line : JSON.stringify(line))).join('\n')}\n`);
  return project.run('walk-tally.mjs', 'docs/records/walks/walk.jsonl', ...args);
}

test('the tension lists the open questions after each step, and the ending is named', () => {
  const output = walk([step(1, { open: ['a'] }), step(2, { open: ['a', 'b'], end: 'win' })]).output;
  assert.match(output, /^2 steps, ended by the game's end, a win\.\n\nTension, the questions open after each step: 1 2$/m);
});

test('the calibration: a question open at the end is unanswered, and one answered on the way is not', () => {
  const planted = walk([step(1, { open: ['what time is it?'] }), step(2, { open: ['what time is it?'] })]).output;
  assert.match(planted, /## Unanswered\n\n- "what time is it\?", open at the end/);
  assert.doesNotMatch(walk([step(1, { open: ['what time is it?'] }), step(2, { open: [] })]).output, /Unanswered/);
});

test('a question open for the stall limit is stalled, and the limit can be given', () => {
  const steps = Array.from({ length: 6 }, (_, index) => step(index + 1, { open: ['where is the harbor?'] }));
  assert.match(walk(steps).output, /## Stalled\n\n- "where is the harbor\?", open from step 1 for 5 steps or more/);
  assert.doesNotMatch(walk(steps, '--stall', '6').output, /Stalled/);
});

test('the feeling of each step is listed with its step, for refinement to hold against the design', () => {
  const output = walk([step(1, { feel: 'open, a lot of space' }), step(2, {}), step(3, { feel: 'scared, twenty attackers' })]).output;
  assert.match(output, /## Feelings\n\n- step 1: open, a lot of space\n- step 3: scared, twenty attackers/);
});

test('distraction counts the steps that chased something other than what mattered most, and a dropped priority is named', () => {
  const output = walk([
    step(1, {}),
    step(2, { distracted: true, question: 'can I climb the rocks?', matters: 'what time is it?' }),
    step(3, { dropped: ['what time is it?'] }),
  ]).output;
  assert.match(output, /## Distraction\n\n1 of 3 steps chased something other than what mattered most\.\n\n- step 2: chased "can I climb the rocks\?" over "what time is it\?"/);
  assert.match(output, /## Dropped\n\n- "what time is it\?", once what mattered most, forgotten at step 3/);
});

test('a forgotten question, a concern, a surprise and an undefined part are each listed with their step', () => {
  const output = walk([
    step(1, { forgotten: ['what does the mill do?'] }),
    step(2, { action: 'press E on the man', concern: 'E might hit him' }),
    step(3, { surprise: true, expect: 'a clock', result: 'no clock anywhere' }),
    step(4, { undefined: ['what the pause menu shows'] }),
  ]).output;
  assert.match(output, /## Forgotten\n\n- "what does the mill do\?", forgotten at step 1, past the cap/);
  assert.match(output, /## Concerns\n\n- step 2, before "press E on the man": E might hit him/);
  assert.match(output, /## Surprises\n\n- step 3: expected a clock, and perceived no clock anywhere/);
  assert.match(output, /## Undefined\n\n- step 4: what the pause menu shows/);
});

test('an act repeated past its limit, case and spaces aside, is a candidate for automation', () => {
  const acts = Array.from({ length: 4 }, (_, index) => step(index + 1, { action: index % 2 === 0 ? 'Chop a tree' : 'chop  a tree' }));
  assert.match(walk(acts, '--max-repeats', '3').output, /## Repeated\n\n- "Chop a tree" 4 times, past 3, a candidate for automation/);
  assert.doesNotMatch(walk(acts).output, /Repeated/);
});

test('a last line that stops the walk names why, and keeps its open questions', () => {
  const output = walk([step(1, { open: ['how do I cross?'] }), { step: 2, question: 'how do I cross?', done: 'no option left', open: ['how do I cross?'] }]).output;
  assert.match(output, /ended by no option left/);
  assert.match(output, /## Unanswered\n\n- "how do I cross\?"/);
});

test('a step out of shape refuses, naming the line, the field and the standard', () => {
  const result = walk([step(1, {}), step(2, { result: '' })]);
  assert.equal(result.status, 1);
  assert.match(result.output, /walk\.jsonl:2 has no result.*The Thought Walk: Findings/);
  assert.match(walk([step(1, { open: 'a' })]).output, /:1 has no open list of text/);
  assert.match(walk(['{ not json']).output, /:1 is no JSON\./);
  assert.match(walk([{ ...step(1, {}), step: 0 }]).output, /:1 has no step number/);
});

test('a walk as a persona names the persona in its first line, and a persona that is no text refuses', () => {
  assert.match(walk([step(1, { persona: 'The Explorer' }), step(2, { persona: 'The Explorer' })]).output, /^2 steps, ended by the step limit, walked as The Explorer\./m);
  assert.match(walk([step(1, { persona: null })]).output, /^1 steps, ended by the step limit\./m);
  assert.match(walk([step(1, { persona: 3 })]).output, /:1 has a persona that is no text/);
});

test('bad arguments refuse with the usage', () => {
  assert.equal(walk([step(1, {})], '--stall', '0').status, 2);
  assert.equal(walk([step(1, {})], '--loud', '1').status, 2);
});

// A fake model that answers the trace of each question from a map of question to reply, and none otherwise.
const tracer = (replies) => `let text = ''; process.stdin.on('data', (chunk) => (text += chunk)); process.stdin.on('end', () => { const replies = ${JSON.stringify(replies)}; const hit = Object.keys(replies).find((question) => text.includes('The question: ' + question)); console.log(hit ? replies[hit] : 'ANSWERED: no\\nWHERE: none'); });`;

test('given the design, an open question the design answers is a miss of the world, and one it does not stays a finding', () => {
  project = new Project();
  const steps = [step(1, { open: ['what do I hold?', 'what time is it?', 'where is the mill?'] })];
  project.write('docs/records/walks/walk.jsonl', `${steps.map((line) => JSON.stringify(line)).join('\n')}\n`);
  project.write('design.md', '# Last Ferry\n\n- The held item slot is empty at the start.\n');
  project.write('tracer.mjs', tracer({ 'what do I hold?': 'ANSWERED: yes\nWHERE: The held item slot is empty at the start', 'where is the mill?': 'ANSWERED: yes\nWHERE: the mill stands west of the fork' }));
  const { status, output } = project.run('walk-tally.mjs', 'docs/records/walks/walk.jsonl', '--design', 'design.md', '--model', `${process.execPath} ${join(project.root, 'tracer.mjs')}`);
  assert.equal(status, 0, output);
  assert.match(output, /## Missed By The World\n\n- "what do I hold\?", which the design answers: "The held item slot is empty at the start"\n/);
  assert.match(output, /## Unanswered\n\n- "what time is it\?", open at the end\n- "where is the mill\?", open at the end/);
});

test('a design without a model, or a model without a design, refuses with exit 2', () => {
  assert.equal(walk([step(1, {})], '--design', 'design.md').status, 2);
  assert.equal(walk([step(1, {})], '--model', 'true').status, 2);
});

test('memory counts the facts stored and recalled, and names a fact the player keeps losing', () => {
  const ferry = 'the ferry leaves at eight';
  const output = walk([step(1, { stored: [ferry, 'sand is warm'] }), step(2, { recalled: [ferry], stored: [ferry] }), step(3, { recalled: [ferry, 'sand is warm'], stored: ['The ferry leaves  at eight'] }), step(4, { stored: [ferry] }), step(5, { stored: [ferry] })]).output;
  assert.match(output, /## Memory\n\n6 facts left the mind for long-term memory, and 3 came back by recall\.\n\n- "the ferry leaves at eight" left the mind 5 times, a fact the player keeps losing/);
  assert.doesNotMatch(output, /"sand is warm" left the mind/);
  assert.doesNotMatch(walk([step(1, {})]).output, /## Memory/);
  const result = walk([step(1, { stored: 'sand' })]);
  assert.equal(result.status, 1);
  assert.match(result.output, /has no stored list of text/);
});

test('the steps a habit ran are counted and listed with the action and the skill, a missed habit named', () => {
  const output = walk([step(1, {}), step(2, { skill: 'chop one pine tree', action: 'chop another pine', missed: false }), step(3, { skill: 'chop one pine tree', action: 'chop the next pine', missed: true })]).output;
  assert.match(output, /## Skills\n\n2 of 3 steps ran a habit, with no model call for the pick\.\n\n- step 2: "chop another pine", the skill "chop one pine tree"\n- step 3: "chop the next pine", the skill "chop one pine tree", which missed its known result, a habit kept past its use/);
  assert.doesNotMatch(walk([step(1, {})]).output, /## Skills/);
});

test('a dream walk counts the hopes the judge fulfilled, delayed and twisted, and names a judge that grants most wishes', () => {
  const dream = (hope, why) => ({ dream: { outcomes: ['a', 'b'], pick: 1, hope, why, added: [] } });
  const output = walk([step(1, dream('delayed', 'builds anticipation')), step(2, dream('fulfilled', 'pays off')), step(3, dream(null, null)), step(4, { dream: { outcomes: [], pick: null, hope: null, why: null, added: [] } })]).output;
  assert.match(output, /## Dreams\n\nOf 3 outcomes dreamed, the judge fulfilled a hope at 1, delayed one at 1, twisted one at 0, and left the hopes aside at 1\.\n\n- step 1: delayed, builds anticipation\n- step 2: fulfilled, pays off\n- step 3: no hope\n/);
  assert.doesNotMatch(output, /grants every wish/);
  assert.match(walk([step(1, dream('fulfilled', 'x')), step(2, dream('fulfilled', 'y')), step(3, dream('twisted', 'z'))]).output, /The judge fulfilled more than half the hopes, a judge that grants every wish\./);
  assert.doesNotMatch(walk([step(1, dream('fulfilled', 'x')), step(2, dream('delayed', 'y'))]).output, /grants every wish/);
  const twisted = [2, 3, 4, 5].map((number) => step(number, dream('twisted', 'x')));
  assert.doesNotMatch(walk([step(1, dream('fulfilled', 'y')), ...twisted.slice(1)]).output, /withholds every payoff/);
  assert.match(walk([step(1, dream('fulfilled', 'y')), ...twisted]).output, /The judge fulfilled fewer than a quarter of the hopes, a judge that withholds every payoff\./);
  assert.doesNotMatch(output, /withholds every payoff/);
  assert.doesNotMatch(walk([step(1, { dream: null })]).output, /## Dreams/);
  assert.doesNotMatch(output, /The judge closed/);
  const closing = walk([step(1, { dream: { outcomes: ['a'], pick: 1, hope: 'twisted', why: 'w', added: [], closes: [{ thread: 'how far off the wolves are', by: 'eighty paces east' }] } }), step(2, { dream: { outcomes: ['a'], pick: 1, hope: 'delayed', why: 'v', added: [], closes: [{ thread: 'a storm', by: 'a storm breaks' }, 'a fire', { thread: 7, by: 'x' }] } })]).output;
  assert.match(closing, /The judge closed 2 owed threads\.\n\n- step 1: twisted, w\n- step 2: delayed, v\n- step 1 closed: how far off the wolves are, by "eighty paces east"\n- step 2 closed: a storm, by "a storm breaks"\n/);
});

test('struggle names the peaks of frustration and boredom, and each question given up', () => {
  const output = walk([step(1, { frustration: 1, boredom: 0 }), step(2, { frustration: 1.7, boredom: 1 }), step(3, { frustration: 0.8, boredom: 0.7, gaveUp: ['where is the raft?'] })]).output;
  assert.match(output, /## Struggle\n\nFrustration peaked at 1\.7 at step 2\.\nBoredom peaked at 1 at step 2\.\n\n- "where is the raft\?", given up at step 3 after four tries the world met with nothing new, a dead end/);
  assert.doesNotMatch(walk([step(1, {})]).output, /## Struggle/);
});

test('with --ends, each part left undefined and each question left open joins the design\'s Open Ends, each once, and a second run adds none', () => {
  project = new Project();
  const steps = [step(1, { undefined: ['how far off the wolves are'] }), step(2, { undefined: ['how far off the wolves are'], open: ['where is the village?'] })];
  project.write('walk.jsonl', `${steps.map((line) => JSON.stringify(line)).join('\n')}\n`).write('design.md', '# Last Ember\n\n## The World\n\n- a fire burns\n');
  const first = project.run('walk-tally.mjs', 'walk.jsonl', '--ends', 'design.md');
  assert.equal(first.status, 0, first.output);
  assert.match(first.output, /Open ends: 2 added to design\.md\./);
  assert.equal(readFileSync(join(project.root, 'design.md'), 'utf8'), '# Last Ember\n\n## The World\n\n- a fire burns\n\n## Open Ends\n\n- how far off the wolves are\n- where is the village?\n');
  assert.match(project.run('walk-tally.mjs', 'walk.jsonl', '--ends', 'design.md').output, /Open ends: 0 added/);
  assert.equal(project.run('walk-tally.mjs', 'walk.jsonl', '--ends', 'missing.md').status, 2);
});

test('a question the trace names the player\'s own choice stays a finding and joins no Open Ends, since no fact of the design closes it', () => {
  project = new Project();
  project.write('walk.jsonl', `${JSON.stringify(step(1, { open: ['should I gather the juniper?', 'how far is the ridge?'] }))}\n`).write('design.md', '# Last Ember\n\n## The World\n\n- a fire burns\n');
  project.write('tracer.mjs', tracer({ 'should I gather the juniper?': 'ANSWERED: choice\nWHERE: none' }));
  const { status, output } = project.run('walk-tally.mjs', 'walk.jsonl', '--design', 'design.md', '--model', `${process.execPath} ${join(project.root, 'tracer.mjs')}`, '--ends', 'design.md');
  assert.equal(status, 0, output);
  assert.match(output, /## Unanswered\n\n- "should I gather the juniper\?", open at the end\n- "how far is the ridge\?", open at the end/);
  assert.match(readFileSync(join(project.root, 'design.md'), 'utf8'), /## Open Ends\n\n- how far is the ridge\?\n$/);
});

test('open ends join the end of an Open Ends list that stands before another section', () => {
  const found = { undefined: [{ part: 'the pass\'s length', step: 1 }], unanswered: ['a storm'] };
  const { design, added } = withEnds('# A\n\n## Open Ends\n\n- a storm\n\n## Notes\n\n- n\n', found);
  assert.deepEqual(added, ["the pass's length"]);
  assert.equal(design, "# A\n\n## Open Ends\n\n- a storm\n- the pass's length\n\n## Notes\n\n- n\n");
  assert.equal(withEnds('# A\n\n## Open Ends\n\n## Notes\n', found).design, "# A\n\n## Open Ends\n\n- the pass's length\n- a storm\n\n## Notes\n");
});

test('an open end that says the same as one listed under Open Ends, or as an earlier new one, is one gap, while a fact of the world says nothing owed', () => {
  const found = { undefined: [{ part: 'how far off the wolves are, and how many', step: 1 }, { part: 'how far off the paws are', step: 2 }, { part: 'the pack\'s exact pace and its distance from the hollow', step: 3 }], unanswered: ['the exact speed or distance of the pack\'s approach'] };
  assert.deepEqual(withEnds('# A\n', found).added, ['how far off the wolves are, and how many', "the pack's exact pace and its distance from the hollow"]);
  assert.deepEqual(withEnds('# A\n\n## Open Ends\n\n- how far off the paws are\n', found).added, ["the pack's exact pace and its distance from the hollow"]);
  assert.deepEqual(withEnds('# A\n\n## The World\n\n- how far off the paws are\n', found).added, ['how far off the wolves are, and how many', "the pack's exact pace and its distance from the hollow"]);
});

test('the learning compares the questions answered and the habits run in the first half of the walk against the last, the middle step of an odd walk left out', () => {
  const answering = (counts, habits = []) => counts.map((count, index) => step(index + 1, { answered: Array.from({ length: count }, (_, at) => `q${at}`), skill: habits.includes(index + 1) ? 'chop' : null }));
  assert.match(walk(answering([1, 0, 2, 1], [4])).output, /## Learning\n\nThe first 2 steps answered 1 questions and ran 0 habits, and the last 2 answered 3 and ran 1, so the player answers more as the walk goes on\.\n/);
  assert.match(walk(answering([2, 0, 9, 1, 0])).output, /The first 2 steps answered 2 questions and ran 0 habits, and the last 2 answered 1 and ran 0, so the player answers fewer as the walk goes on\./);
  assert.match(walk(answering([1, 0, 0, 1])).output, /so the player answers as many as the walk goes on\./);
  assert.doesNotMatch(walk(answering([1, 0, 2])).output, /## Learning/);
});

test('with --aloud, the walk follows in the player\'s own words, a paragraph a step, beside any other flag', () => {
  const steps = [
    step(1, { question: null, action: 'start the game', expect: 'The game starts.', result: 'A beach.', learned: ['A beach lies here.'], feel: 'Curious' }),
    step(2, { matters: 'where is the harbor?', skill: 'look', concern: 'the tide.', learned: [], feel: null, gaveUp: ['what time is it?'] }),
    { step: 3, done: 'no option left', open: [] },
  ];
  const { status, output } = walk(steps, '--stall', '6', '--aloud');
  assert.equal(status, 0, output);
  assert.match(output, /\n## Think-Aloud\n\n\*\*Step 1\.\*\* I do: start the game, expecting the game starts\. I see: A beach\. I learn: A beach lies here\. I feel curious\.\n\n\*\*Step 2\.\*\* What matters most: where is the harbor\? I ask: what time is it\? By habit, I do: look at the HUD, expecting a clock\. I worry: the tide\. I see: a minimap and a health bar\. I give up on: what time is it\?\n$/);
  assert.doesNotMatch(walk(steps).output, /Think-Aloud/);
});

test('given a model, a new open end it names as asking the same as a lower-numbered one, listed or new, is one gap, and a pairing upward or past the list drops nothing', () => {
  const asked = [];
  const ask = (prompt) => {
    asked.push(prompt);
    return 'SAME: 2 = 1\nSAME: 4 = 2\nSAME: 3 = 9\nSAME: 9 = 1\nSAME: 1 = 1';
  };
  const found = { undefined: [{ part: "the pack's distance from the hollow", step: 1 }, { part: "the climb's height", step: 2 }, { part: 'how near the pack has come', step: 3 }], unanswered: [] };
  const { added } = withEnds('# A\n\n## Open Ends\n\n- how far off the wolves are\n', found, ask);
  assert.deepEqual(added, ["the climb's height"]);
  assert.match(asked[0], /\n\n1\. how far off the wolves are\n2\. the pack's distance from the hollow\n3\. the climb's height\n4\. how near the pack has come$/);
  assert.deepEqual(withEnds('# A\n', { undefined: [{ part: 'one gap', step: 1 }], unanswered: [] }, ask).added, ['one gap']);
  assert.equal(asked.length, 1);
});

test('with --ends beside a design and a model, the run asks the model which new ends repeat, and writes one of each', () => {
  project = new Project();
  const steps = [step(1, { undefined: ['how far off the wolves are', "the pack's distance from the hollow"] })];
  project.write('walk.jsonl', `${steps.map((line) => JSON.stringify(line)).join('\n')}\n`).write('design.md', '# Last Ember\n\n## The World\n\n- a fire burns\n');
  project.write('same.mjs', "let text = ''; process.stdin.on('data', (chunk) => (text += chunk)); process.stdin.on('end', () => console.log(text.includes('asks for the same fact') ? 'SAME: 2 = 1' : 'ANSWERED: no\\nWHERE: none'));");
  const { status, output } = project.run('walk-tally.mjs', 'walk.jsonl', '--design', 'design.md', '--model', `${process.execPath} ${join(project.root, 'same.mjs')}`, '--ends', 'design.md');
  assert.equal(status, 0, output);
  assert.match(output, /Open ends: 1 added to design\.md\./);
  assert.match(readFileSync(join(project.root, 'design.md'), 'utf8'), /## Open Ends\n\n- how far off the wolves are\n$/);
});

test('the beliefs are listed with their steps, and given the design, one it contradicts at a phrase it holds is a misconception', () => {
  project = new Project();
  const steps = [step(1, {}), step(5, { beliefs: ['the saw needs an operator', 'the clock runs on its own'] }), step(10, { beliefs: ['the raft needs twelve planks'] })];
  project.write('walk.jsonl', `${steps.map((line) => JSON.stringify(line)).join('\n')}\n`).write('design.md', '# Last Ferry\n\n- The saw cuts a log into six planks on its own.\n- The clock runs on its own.\n');
  project.write('weigh.mjs', `let text = ''; process.stdin.on('data', (chunk) => (text += chunk)); process.stdin.on('end', () => { const replies = ${JSON.stringify({ 'the saw needs an operator': 'VERDICT: contradicted\nWHERE: The saw cuts a log into six planks on its own', 'the clock runs on its own': 'VERDICT: backed\nWHERE: The clock runs on its own', 'the raft needs twelve planks': 'VERDICT: contradicted\nWHERE: the raft floats on ten' })}; const hit = Object.keys(replies).find((belief) => text.includes('The belief: ' + belief)); console.log(hit ? replies[hit] : 'ANSWERED: no\\nWHERE: none'); });`);
  const { status, output } = project.run('walk-tally.mjs', 'walk.jsonl', '--design', 'design.md', '--model', `${process.execPath} ${join(project.root, 'weigh.mjs')}`);
  assert.equal(status, 0, output);
  assert.match(output, /## Beliefs\n\n- step 5: the saw needs an operator\n- step 5: the clock runs on its own\n- step 10: the raft needs twelve planks\n/);
  assert.match(output, /## Misconceptions\n\n- "the saw needs an operator", at step 5, which the design contradicts: "The saw cuts a log into six planks on its own"\n$/);
  assert.doesNotMatch(walk([step(1, {})]).output, /## Beliefs/);
  const shapeless = walk([step(1, { beliefs: 'one' })]);
  assert.equal(shapeless.status, 1);
  assert.match(shapeless.output, /has no beliefs list of text/);
});
