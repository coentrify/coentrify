// The cases of the Refuse Wrap-Up Questions spec, run against the base script as a Claude Code PreToolUse hook.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

function wrapUp(input) {
  project = new Project();
  return project.hook('refuse-wrap-up-questions.mjs', JSON.stringify({ tool_name: 'WrapUp', tool_input: input }));
}

const RECAP = 'The walk ran, and the calibration held.';

test('a call with a recap alone passes', () => {
  assert.equal(wrapUp({ recap: RECAP }).status, 0);
});

test('a call with a question refuses, naming the standard and the fix', () => {
  const result = wrapUp({ recap: RECAP, ask: 'Build the runner next?' });
  assert.equal(result.status, 2);
  assert.match(result.output, /Free Text Replies, No Buttons.*recap alone.*in prose/s);
});

test('a call with answer options refuses', () => {
  assert.equal(wrapUp({ recap: RECAP, actions: [{ label: 'Build the runner' }] }).status, 2);
});

test('a call with an empty question or an empty list of options passes', () => {
  assert.equal(wrapUp({ recap: RECAP, ask: ' ', actions: [] }).status, 0);
});
