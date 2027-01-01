// The cases of the Brief Check spec, run against the base script as Claude Code hands it an agent's start.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, test } from 'node:test';
import { MATCHER } from '../../tools/scripts/brief-check.mjs';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const SCRATCH = 'Your scratch folder: /tmp/session/scratchpad/builder-2.';
const start = (input) => {
  project ??= new Project().commit({ 'readme.md': '# Shop\n' });
  return project.hook('brief-check.mjs', JSON.stringify({ tool_name: 'Agent', cwd: project.root, tool_input: input }));
};
const passes = (input) => {
  const { status, output } = start(input);
  assert.equal(status, 0, output);
  assert.equal(output, '');
};
const refuses = (input, words) => {
  const { status, output } = start(input);
  assert.equal(status, 2, JSON.stringify(input));
  assert.match(output, words);
};

test('the matcher takes the start of an agent, and stands in the spec', () => {
  assert.ok(readFileSync(new URL('../../tools/specs/brief-check.md', import.meta.url), 'utf8').includes(`\`${MATCHER}\``));
  assert.match('Agent', new RegExp(`^(?:${MATCHER})$`));
  assert.doesNotMatch('SendMessage', new RegExp(`^(?:${MATCHER})$`));
});

test('a brief for an agent in a worktree of its own names a scratch folder that ends in its name', () => {
  const own = { description: 'builder-2 on the bell', isolation: 'worktree' };
  refuses({ ...own, prompt: 'Build FEAT-1.' }, /scratch folder[\s\S]*builder-2[\s\S]*Every Brief Says/);
  passes({ ...own, prompt: `Build FEAT-1.\n${SCRATCH}` });
  passes({ ...own, prompt: 'Build FEAT-1.\n- Scratch folder: `/tmp/session/scratchpad/builder-2/`, for every script and log.' });
  passes({ ...own, prompt: 'Build FEAT-1.\nScripts and drafts go to /tmp/session/scratchpad/builder-2-bell.' });
  refuses({ ...own, prompt: 'Build FEAT-1.\nYour scratch folder: /tmp/session/scratchpad.' }, /builder-2/);
  refuses({ ...own, prompt: 'Build FEAT-1.\nYour scratch folder: /tmp/session/scratchpad/builder-21.' }, /builder-2/);
  refuses({ ...own, prompt: 'Build FEAT-1.\nWork in /shop/.claude/worktrees/builder-2.' }, /scratch folder/);
  passes({ name: 'tester-1', description: 'try the bell', isolation: 'worktree', prompt: 'Try it. Scratch: /tmp/s/tester-1' });
});

test('an agent with no numbered name needs a folder below the shared one', () => {
  refuses({ description: 'try the bell', isolation: 'worktree', prompt: 'Try it.' }, /scratch folder/);
  passes({ description: 'try the bell', isolation: 'worktree', prompt: 'Try it. Your scratch folder is /tmp/s/scratchpad/bell.' });
  refuses({ description: 'try the bell', isolation: 'worktree', prompt: 'Try it. Your scratch folder is /tmp/s/scratchpad.' }, /scratch folder/);
});

test('a brief names the worktree of a builder the harness gives none', () => {
  refuses({ description: 'builder-2', prompt: `Build FEAT-1 in a free worktree.\n${SCRATCH}` }, /names no worktree[\s\S]*never leaves the choice/);
  passes({ description: 'builder-2', prompt: `Build FEAT-1.\nYour worktree: /shop/.worktrees/feat-1.\n${SCRATCH}` });
  passes({ description: 'builder-2', prompt: `Build FEAT-1. Start with \`git worktree add ../shop-feat-1 -b feat-1\`.\n${SCRATCH}` });
});

test('a brief that sends any agent into a listed worktree is asked for the scratch folder', () => {
  project = new Project().commit({ 'readme.md': '# Shop\n' });
  project.git('worktree', 'add', '-q', '-b', 'feat-1', '.worktrees/one');
  refuses({ description: 'tester-1', prompt: `Try the bell in ${project.root}/.worktrees/one.` }, /tester-1/);
  passes({ description: 'tester-1', prompt: `Try the bell in ${project.root}/.worktrees/one. Scratch folder: /tmp/s/tester-1` });
});

test('a brief for a builder never ties its work to a coming release', () => {
  const own = { description: 'builder-2 on the bell', isolation: 'worktree' };
  const brief = (line) => ({ ...own, prompt: `Build FEAT-1.\n${line}\n${SCRATCH}` });
  for (const line of [
    'This lands after the release.',
    'Start once the release is out.',
    'Your branch stays open till the next release goes out.',
    'The release is on Friday, so this waits until after the release.',
    'Hold the merge until the next release.',
    'Your work waits for the release, so take your time.',
    'Do not land before 1.4 is released.',
    'The branch lands after v1.4.0.',
    'This ticket is not for this release.',
  ]) {
    refuses(brief(line), /coming release[\s\S]*Work Never Waits For A Release/);
  }
  refuses({ description: 'builder-2', prompt: `Build FEAT-1.\nYour worktree: /shop/.worktrees/feat-1.\nIt lands after the release.\n${SCRATCH}` }, /coming release/);
});

test('a brief may speak of a release where the director said so, or where the product has one', () => {
  const own = { description: 'builder-2 on the bell', isolation: 'worktree' };
  const brief = (line) => ({ ...own, prompt: `Build FEAT-1.\n${line}\n${SCRATCH}` });
  for (const line of [
    'This lands after the release, by the director at 2026-10-23#1405.',
    'The sound starts after the release of the button.',
    'The page opens after the release notes.',
    'Start the sound when the release is heard.',
    'The method was removed after v0.170.0, so build on the new one.',
    'Build the gate that opens after 1.5 seconds.',
    'This waits on the release branch to be green.',
    'The app builds with the release settings.',
    'Land it as soon as it is done, whatever the release holds.',
    'The shop shows a thank-you to whoever bought it before the release date.',
  ]) {
    passes(brief(line));
  }
  passes({ description: 'scout-1', prompt: 'Find what lands after the release.' });
  passes({ name: 'tester-1', isolation: 'worktree', prompt: 'Try it after the release.\nScratch: /tmp/s/tester-1' });
});

test('an agent that works in no worktree, a fork and another tool pass', () => {
  passes({ description: 'scout-1', prompt: 'Find where the bell rings.' });
  passes({ description: 'find the bell', prompt: 'Leave the worktrees alone.' });
  passes({ description: 'scout-1', prompt: 'Read what docs/tooling/worktrees.md says of a worktree.' });
  passes({ subagent_type: 'fork', description: 'builder-2', isolation: 'worktree', prompt: 'Go on.' });
  const { status } = project.hook('brief-check.mjs', JSON.stringify({ tool_name: 'SendMessage', tool_input: { to: 'a1', message: 'Build it in a worktree.' } }));
  assert.equal(status, 0);
});
