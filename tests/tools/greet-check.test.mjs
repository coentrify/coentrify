// The cases of the Greet Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { banner, commands } from '../../tools/scripts/greet-check.mjs';
import { Project } from './project.mjs';

const ROOT = new URL('../../', import.meta.url);
const COMMANDS = readFileSync(new URL('commands.md', ROOT), 'utf8');
const ONBOARDING = readFileSync(new URL('onboarding.md', ROOT), 'utf8');
const PLAIN = banner(undefined, ONBOARDING);
const FULL = ONBOARDING.match(/first setup shows the full banner in its place\.\n\n```\n([\s\S]*?)\n```/)[1];
const ENTRY_BANNER = 'lamp\nThe lamp greets you.';
const ENTRY_POINT = `# Lamp\n\nA command ends with the greeting at the top of its closing reply, shown as it is:\n\n\`\`\`\n${ENTRY_BANNER}\n\`\`\`\n`;

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

// A project with the installed pages, a transcript ending in the prompt given, and the hook's JSON.
function stop(prompt, reply, { active = false, entryPoint, transcript = [] } = {}) {
  project = new Project();
  project.write('node_modules/coentrify/src/commands.md', COMMANDS).write('node_modules/coentrify/src/onboarding.md', ONBOARDING);
  if (entryPoint !== undefined) {
    project.write('CLAUDE.md', entryPoint);
  }
  const lines = [{ type: 'user', message: { role: 'user', content: prompt } }, ...transcript].map((entry) => JSON.stringify(entry)).join('\n');
  project.write('transcript.jsonl', `${lines}\n`);
  return project.hook('greet-check.mjs', JSON.stringify({ stop_hook_active: active, last_assistant_message: reply, transcript_path: join(project.root, 'transcript.jsonl') }));
}

const DONE = 'The project is up to date.';

test('the commands read from the commands page are its seven commands', () => {
  assert.deepEqual(commands(COMMANDS), [
    'coentrify',
    'coentrify make no mistakes',
    'coentrify explain',
    'coentrify update',
    'coentrify game',
    'coentrify extract flavors',
    'coentrify weigh',
  ]);
});

for (const [shape, prompt] of Object.entries({
  'a command at the end of a sentence': 'Read the filings first, then, coentrify update',
  'a command in backticks inside a sentence': 'Please run `coentrify update` for me.',
  'the bare word on a line of its own': 'coentrify',
  'a command in another case': 'Coentrify Extract Flavors',
})) {
  test(`refuses ${shape} without the greeting, holding the banner from Greet`, () => {
    const result = stop(prompt, DONE);
    assert.equal(result.status, 2);
    assert.match(result.output, /the entry point's greeting line, Greet in the onboarding/);
    assert.ok(result.output.includes(`\`\`\`\n${PLAIN}\n\`\`\``), result.output);
  });
}

for (const [shape, prompt] of Object.entries({
  'a longer word': 'coentrify updates are due',
  'a hyphenated name': 'run the coentrify-update script',
  'the tool named in a sentence': 'file it with coentrify',
  'no command': 'any filings',
})) {
  test(`passes ${shape}, silently`, () => {
    const result = stop(prompt, DONE);
    assert.equal(result.status, 0, result.output);
    assert.equal(result.output, '');
  });
}

test('the banner comes from the entry point where it holds one', () => {
  const result = stop('coentrify update', DONE, { entryPoint: ENTRY_POINT });
  assert.equal(result.status, 2);
  assert.ok(result.output.includes(`\`\`\`\n${ENTRY_BANNER}\n\`\`\``), result.output);
});

test('a reply with the plain banner, one with the full banner and a turn already refused pass', () => {
  assert.equal(stop('coentrify update', `\`\`\`\n${PLAIN}\n\`\`\`\n\n${DONE}`).status, 0);
  assert.equal(stop('coentrify', `\`\`\`\n${FULL}\n\`\`\`\n\nThe project is set up.`).status, 0);
  assert.equal(stop('coentrify update', DONE, { active: true }).status, 0);
});

test('the prompt is read past tool results, hook feedback, system reminders and messages of other sessions', () => {
  const transcript = [
    { type: 'assistant', message: { content: [{ type: 'text', text: 'Updating.' }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', content: 'any filings' }] } },
    { type: 'user', message: { content: 'Stop hook feedback: any filings' } },
    { type: 'user', message: { content: '<system-reminder>any filings</system-reminder>' } },
    { type: 'user', isMeta: true, message: { content: 'any filings' } },
    { type: 'user', message: { content: '<cross-session-message>any filings</cross-session-message>' } },
  ];
  assert.equal(stop('coentrify update', DONE, { transcript }).status, 2);
});

test("a later turn that a task's notification or another session's message started passes, and one the director started is judged", () => {
  const ended = { type: 'assistant', message: { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Updated.' }] } };
  for (const started of ['<task-notification>a task finished</task-notification>', '<cross-session-message>a report</cross-session-message>']) {
    const transcript = [ended, { type: 'user', message: { content: started } }];
    assert.equal(stop('coentrify update', DONE, { transcript }).status, 0);
    project.remove();
  }
  const transcript = [ended, { type: 'user', message: { content: 'and coentrify update again' } }];
  assert.equal(stop('any filings', DONE, { transcript }).status, 2);
});

test('the banner in Greet holds no run of spaces and no line past 50 columns', () => {
  assert.doesNotMatch(PLAIN, / {2}/);
  assert.ok(PLAIN.split('\n').every((line) => line.length <= 50));
});

const fence = (text) => `\`\`\`\n${text}\n\`\`\``;
const MISSPELLED = PLAIN.replace('Systems', 'Sytems');

for (const [shape, reply] of Object.entries({
  'a misspelled block before the banner': `${fence(MISSPELLED)}\n\n${fence(PLAIN)}\n\n${DONE}`,
  'the banner twice': `${fence(PLAIN)}\n\n${fence(PLAIN)}\n\n${DONE}`,
  'another block before the banner': `${fence('npm test')}\n\n${fence(PLAIN)}\n\n${DONE}`,
})) {
  test(`refuses a reply with ${shape}, naming the fix`, () => {
    const result = stop('coentrify update', reply);
    assert.equal(result.status, 2);
    assert.match(result.output, /The greeting block opens the reply once, exactly as the banner, with no other block before it/);
    assert.ok(result.output.includes(fence(PLAIN)), result.output);
  });
}

test('refuses a wrong greeting on a turn that names no command', () => {
  assert.equal(stop('any filings', `${fence(MISSPELLED)}\n\n${DONE}`).status, 2);
});

test('the banner once at the top, the full banner and a block holding a command line pass', () => {
  assert.equal(stop('coentrify update', `${fence(PLAIN)}\n\n${DONE}\n\n${fence('npm test')}`).status, 0);
  assert.equal(stop('coentrify', `${fence(FULL)}\n\nThe project is set up.`).status, 0);
  assert.equal(stop('any filings', `${fence('coentrify update')}\n\n${DONE}`).status, 0);
});
