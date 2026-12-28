// The cases of the Chat Options Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

function stop(reply, { active = false, settings = {} } = {}) {
  project ??= new Project(settings);
  return project.hook('chat-options-check.mjs', JSON.stringify({ stop_hook_active: active, last_assistant_message: reply }));
}

const REFUSES = {
  'a list': 'FEAT-12 asks how the door opens:\n\na) it slides\nb) it swings\n',
  'bold labels': 'FEAT-12 asks how the door opens:\n\n- **A.** it slides\n- **B.** it swings\n',
  'brackets': 'FEAT-12: (a) it slides, or (b) it swings?',
  'a point opening a line': 'FEAT-12 asks how the door opens.\na. it slides\nb. it swings\n',
  'named options': 'FEAT-12: Option A slides the door, Option B swings it.',
  'numbered options': 'FEAT-12: Option 1 slides the door, Option 2 swings it.',
  'one line': 'FEAT-12 asks: a) slide, b) swing, c) fold.',
};
const PASSES = {
  'a pointer': 'FEAT-12 - Door Opening - waits for your pick in its Question.',
  'a first option alone': 'FEAT-12 has a) one open point left.',
  'a second before a first': 'b) came first, and a) came later.',
  'a numbered list of events': 'Landed:\n\n1. STORY-2 - User Onboarding\n2. STORY-3 - The Door\n',
  'options in code': 'The template reads:\n\n```\na) first\nb) second\n```\n\nand `a) b)` stays code.',
  'calls': 'The helper calls f(a) and then g(b).',
};

for (const [shape, reply] of Object.entries(REFUSES)) {
  test(`refuses ${shape}, naming The Conductor and the fix`, () => {
    const result = stop(reply);
    assert.equal(result.status, 2);
    assert.match(result.output, /\(The Conductor, What It Says\)/);
    assert.match(result.output, /names the ticket's story by its id and title, and the ticket by its id/);
  });
}

for (const [shape, reply] of Object.entries(PASSES)) {
  test(`passes ${shape}`, () => {
    const result = stop(reply);
    assert.equal(result.status, 0, result.output);
  });
}

test('a turn a stop hook already refused is let through, and talk on questions stands the hook aside', () => {
  assert.equal(stop(REFUSES['a list'], { active: true }).status, 0);
  project.remove();
  project = undefined;
  assert.equal(stop(REFUSES['a list'], { settings: { talk: 'questions' } }).status, 0);
});

test('without the field, the hook reads the last reply in the transcript', () => {
  project = new Project();
  const transcript = [
    { type: 'user', message: { content: 'Which way?' } },
    { type: 'assistant', message: { content: [{ type: 'text', text: REFUSES['a list'] }] } },
  ]
    .map((entry) => JSON.stringify(entry))
    .join('\n');
  project.write('transcript.jsonl', transcript);
  const result = project.hook('chat-options-check.mjs', JSON.stringify({ stop_hook_active: false, transcript_path: `${project.root}/transcript.jsonl` }));
  assert.equal(result.status, 2);
});
