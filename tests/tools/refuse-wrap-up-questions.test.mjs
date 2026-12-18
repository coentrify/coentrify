// The cases of the Refuse Wrap-Up Questions spec, run against the base script as a Claude Code PreToolUse hook.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, test } from 'node:test';
import { MATCHER } from '../../tools/scripts/refuse-wrap-up-questions.mjs';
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

test('the matcher takes the wrap-up call of each app, and no other tool', () => {
  const matcher = new RegExp(`^(?:${MATCHER})$`);
  for (const tool of ['WrapUp', 'mcp__ccd_turn__wrap_up']) {
    assert.match(tool, matcher);
  }
  for (const tool of ['Write', 'Bash', 'mcp__ccd_turn__wrap_up_later']) {
    assert.doesNotMatch(tool, matcher);
  }
});

test('the spec and coentrify\'s own settings wire the base script\'s matcher', () => {
  const spec = readFileSync(new URL('../../tools/specs/refuse-wrap-up-questions.md', import.meta.url), 'utf8');
  assert.ok(spec.includes(`matcher \`${MATCHER}\``));
  const settings = JSON.parse(readFileSync(new URL('../../.claude/settings.json', import.meta.url), 'utf8'));
  const wired = settings.hooks.PreToolUse.filter((entry) => entry.hooks.some((hook) => hook.command.includes('refuse-wrap-up-questions.mjs')));
  assert.deepEqual(wired.map((entry) => entry.matcher), [MATCHER]);
});
