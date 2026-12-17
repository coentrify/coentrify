// The cases of the Walk Tally spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const step = (fields) => ({ goal: 'Reach the harbor before night', need: 'the time', expected: 'below the minimap', basis: 'convention', outcome: 'found', act: 'walk on', ...fields });

// Runs the tally on a trace of the steps given, each a line, or each line as given when it is a string.
function walk(steps, ...args) {
  project = new Project();
  project.write('docs/records/walks/walk.jsonl', `${steps.map((line) => (typeof line === 'string' ? line : JSON.stringify(line))).join('\n')}\n`);
  return project.run('walk-tally.mjs', 'docs/records/walks/walk.jsonl', ...args);
}

test('the calibration: a clock taken off the screen is a missing need, and the intact design has no findings', () => {
  const planted = walk([step({ outcome: 'missing', act: 'guess the time' })]);
  assert.equal(planted.status, 0);
  assert.match(planted.output, /## Missing\n\n- "the time" for "Reach the harbor before night", expected below the minimap \(convention\)/);
  assert.match(walk([step({})]).output, /1 steps over 1 goals\.\nNo findings\./);
});

test('a need found elsewhere names where', () => {
  assert.match(walk([step({ outcome: 'elsewhere', where: 'at the top of the phone', act: 'open the phone' })]).output, /## Found Elsewhere[\s\S]*found at the top of the phone/);
});

test('a deliberate absence is a finding until it is introduced', () => {
  const output = walk([step({ outcome: 'deliberate', introduced: false }), step({ need: 'the date', outcome: 'deliberate', introduced: true })]).output;
  assert.match(output, /## Not Introduced\n\n- "the time"/);
  assert.doesNotMatch(output, /"the date"/);
});

test('a goal past its step limit is named with its count, and the limit can be given', () => {
  const eleven = Array.from({ length: 11 }, () => step({}));
  assert.match(walk(eleven).output, /## Too Many Steps\n\n- "Reach the harbor before night" took 11 steps, past 10/);
  assert.doesNotMatch(walk(eleven, '--max-steps', '11').output, /Too Many Steps/);
});

test('an act repeated past its limit, case and spaces aside, is a candidate for automation', () => {
  const acts = Array.from({ length: 4 }, (_, index) => step({ goal: `Gather wood ${index}`, act: index % 2 === 0 ? 'Chop a tree' : 'chop  a tree' }));
  assert.match(walk(acts, '--max-repeats', '3').output, /## Repeated\n\n- "Chop a tree" 4 times, past 3, a candidate for automation/);
  assert.doesNotMatch(walk(acts).output, /Repeated/);
});

test('a step out of shape refuses, naming the line, the field and the standard', () => {
  const result = walk([step({}), step({ outcome: 'elsewhere' })]);
  assert.equal(result.status, 1);
  assert.match(result.output, /walk\.jsonl:2 is found elsewhere, and names no where.*The Thought Walk/);
  assert.match(walk([step({ basis: 'hunch' })]).output, /:1 has basis "hunch"/);
  assert.match(walk(['{ not json']).output, /:1 is no JSON\./);
  assert.match(walk([step({ act: '' })]).output, /:1 has no act/);
});

test('bad arguments refuse with the usage', () => {
  assert.equal(walk([step({})], '--max-steps', '0').status, 2);
  assert.equal(walk([step({})], '--loud').status, 2);
});
