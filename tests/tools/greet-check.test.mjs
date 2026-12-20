// The cases of the Greet Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { banner } from '../../tools/scripts/greet-check.mjs';
import { Project } from './project.mjs';

const ROOT = new URL('../../', import.meta.url);
const ONBOARDING = readFileSync(new URL('onboarding.md', ROOT), 'utf8');
const PLAIN = banner(undefined, ONBOARDING);
const FULL = ONBOARDING.match(/first setup shows the full banner in its place\.\n\n```\n([\s\S]*?)\n```/)[1];
const ENTRY_BANNER = 'lamp\nThe lamp greets you.';
const ENTRY_POINT = `# Lamp\n\nThe greeting shows at the top of the first closing reply once the project reaches a new coentrify version, shown as it is:\n\n\`\`\`\n${ENTRY_BANNER}\n\`\`\`\n`;
const DONE = 'The project is up to date.';
const fence = (text) => `\`\`\`\n${text}\n\`\`\``;
const GREETED = `${fence(PLAIN)}\n\n${DONE}`;
const MISSPELLED = PLAIN.replace('Systems', 'Sytems');

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

// A project at a version, with the installed onboarding, and the version greeted last, if any.
function setUp({ version = '1.1.0', greeted, entryPoint } = {}) {
  project = new Project({ version });
  project.write('node_modules/coentrify/src/onboarding.md', ONBOARDING);
  if (entryPoint !== undefined) {
    project.write('CLAUDE.md', entryPoint);
  }
  if (greeted !== undefined) {
    writeFileSync(join(project.root, '.git/coentrify-greeted'), `${greeted}\n`);
  }
  return project;
}

const stop = (reply, { active = false, folder = '.' } = {}) =>
  project.withinIn(folder, {}, 'greet-check.mjs', JSON.stringify({ stop_hook_active: active, last_assistant_message: reply }));
const greeted = () => (existsSync(join(project.root, '.git/coentrify-greeted')) ? readFileSync(join(project.root, '.git/coentrify-greeted'), 'utf8').trim() : undefined);

test('a new version refuses a reply without the greeting, holding the banner from Greet', () => {
  setUp({ greeted: '1.0.0' });
  const result = stop(DONE);
  assert.equal(result.status, 2);
  assert.match(result.output, /the project reached coentrify 1\.1\.0, and the closing reply lacks the greeting/);
  assert.ok(result.output.includes(fence(PLAIN)), result.output);
  assert.equal(greeted(), '1.0.0');
});

test('a new version records a reply that shows the greeting', () => {
  setUp({ greeted: '1.0.0' });
  assert.equal(stop(GREETED).status, 0);
  assert.equal(greeted(), '1.1.0');
});

test('a turn a stop hook refused records a greeting it shows, and asks nothing more', () => {
  setUp({ greeted: '1.0.0' });
  assert.equal(stop(DONE, { active: true }).status, 0);
  assert.equal(greeted(), '1.0.0');
  assert.equal(stop(GREETED, { active: true }).status, 0);
  assert.equal(greeted(), '1.1.0');
});

test('a version greeted already refuses the greeting and passes a reply without it, silently', () => {
  setUp({ greeted: '1.1.0' });
  const result = stop(GREETED);
  assert.equal(result.status, 2);
  assert.match(result.output, /the greeting shows on 1\.1\.0, greeted already/);
  assert.deepEqual([stop(DONE).status, stop(DONE).output], [0, '']);
});

test('a worktree is never asked the greeting, and a greeting there on a version greeted already is refused', () => {
  setUp({ greeted: '1.0.0' });
  project.commit({});
  project.git('worktree', 'add', '-q', 'tree', '-b', 'work');
  assert.deepEqual([stop(DONE, { folder: 'tree' }).status, greeted()], [0, '1.0.0']);
  writeFileSync(join(project.root, '.git/coentrify-greeted'), '1.1.0\n');
  assert.equal(stop(GREETED, { folder: 'tree' }).status, 2);
});

test('no record asks nothing and keeps the version, so a first setup shows its full banner', () => {
  setUp();
  assert.deepEqual([stop(DONE).status, greeted()], [0, '1.1.0']);
  project.remove();
  setUp();
  assert.deepEqual([stop(`${fence(FULL)}\n\nThe project is set up.`).status, greeted()], [0, '1.1.0']);
});

test('the banner comes from the entry point where it holds one', () => {
  setUp({ greeted: '1.0.0', entryPoint: ENTRY_POINT });
  const result = stop(DONE);
  assert.equal(result.status, 2);
  assert.ok(result.output.includes(fence(ENTRY_BANNER)), result.output);
});

for (const [shape, reply] of Object.entries({
  'a misspelled block before the banner': `${fence(MISSPELLED)}\n\n${fence(PLAIN)}\n\n${DONE}`,
  'the banner twice': `${fence(PLAIN)}\n\n${fence(PLAIN)}\n\n${DONE}`,
  'another block before the banner': `${fence('npm test')}\n\n${fence(PLAIN)}\n\n${DONE}`,
  'a misspelled greeting alone': `${fence(MISSPELLED)}\n\n${DONE}`,
})) {
  test(`refuses a reply with ${shape} on any turn, naming the fix`, () => {
    setUp({ greeted: '1.0.0' });
    const result = stop(reply);
    assert.equal(result.status, 2);
    assert.match(result.output, /exactly as the banner, with no other block before it/);
  });
}

test('the greeting once at the top, the full banner and a block holding a command line pass on a new version', () => {
  setUp({ greeted: '1.0.0' });
  assert.equal(stop(`${fence(PLAIN)}\n\n${DONE}\n\n${fence('npm test')}`).status, 0);
  project.remove();
  setUp({ greeted: '1.0.0' });
  assert.equal(stop(`${fence(FULL)}\n\nThe project is set up.`).status, 0);
  project.remove();
  setUp({ greeted: '1.1.0' });
  assert.equal(stop(`${fence('coentrify update')}\n\n${DONE}`).status, 0);
});

test('the banner in Greet holds no run of spaces and no line past 50 columns', () => {
  assert.doesNotMatch(PLAIN, / {2}/);
  assert.ok(PLAIN.split('\n').every((line) => line.length <= 50));
});
