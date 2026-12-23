// The cases of the Agent Field Reminder spec, run against the base script as Claude Code hands it a launch.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

function launch(prompt, settings = { workflow: 'tickets' }) {
  project = new Project(settings);
  return project.hook('agent-field-reminder.mjs', JSON.stringify({ hook_event_name: 'PostToolUse', tool_name: 'Agent', tool_input: { description: 'Build a story', prompt } }));
}

test('a launch whose brief names tickets answers with one line naming each id once', () => {
  const result = launch('Build STORY-12: FEAT-214, then BUG-31. FEAT-214 first. Read UTF-8 notes.');
  assert.equal(result.status, 0);
  const answer = JSON.parse(result.output);
  assert.equal(answer.hookSpecificOutput.hookEventName, 'PostToolUse');
  assert.match(answer.hookSpecificOutput.additionalContext, /agent field.*: STORY-12, FEAT-214, BUG-31\. .*\(The Conductor\)\.$/);
});

test('a launch that names no ticket, and one in a project on another workflow, print nothing', () => {
  assert.equal(launch('Find where the save menu opens').output, '');
  project.remove();
  assert.equal(launch('Build FEAT-214', { workflow: 'simple' }).output, '');
});

test('a launch whose brief names a Game and a Lore ticket names both', () => {
  assert.match(JSON.parse(launch('Design GAME-4 and LORE-7').output).hookSpecificOutput.additionalContext, /: GAME-4, LORE-7\./);
});
