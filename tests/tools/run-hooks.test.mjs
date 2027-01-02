// The cases of the Run Hooks spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const bash = (command) => JSON.stringify({ tool_input: { command } });

test('two passing hooks run in one process on a clean command and exit 0', () => {
  project = new Project();
  const { status, output } = project.hook('run-hooks.mjs', bash('git status'), 'commit-gate.mjs', 'wait-gate.mjs');
  assert.equal(status, 0, output);
});

test('the first refusal stops the run with exit 2 and later hooks do not run', () => {
  project = new Project();
  project.write(
    'scripts/sentinel.mjs',
    'console.error("SENTINEL RAN");\n',
  );
  const { status, output } = project.hook('run-hooks.mjs', bash('git stash'), 'commit-gate.mjs', 'scripts/sentinel.mjs');
  assert.equal(status, 2, output);
  assert.match(output, /stash/i);
  assert.doesNotMatch(output, /SENTINEL RAN/);
});

test('a hook spec with flags passes its flags, and a project-local script reads shared input', () => {
  project = new Project({ room: { heavy: ['npm run build'] } });
  project.write(
    'scripts/echo-cmd.mjs',
    'const payload = JSON.parse(process.env.COENTRIFY_HOOK_INPUT || "{}");\nconsole.log(`LOCAL:${process.argv[2]}:${payload.tool_input?.command}`);\n',
  );
  const ok = project.hook('run-hooks.mjs', bash('git status'), 'room.mjs --hook', 'scripts/echo-cmd.mjs --tag');
  assert.equal(ok.status, 0, ok.output);
  assert.match(ok.output, /LOCAL:--tag:git status/);
  const refused = project.hook('run-hooks.mjs', bash('npm run build'), 'room.mjs --hook');
  assert.equal(refused.status, 2, refused.output);
});

test('calling run-hooks with no arguments or an unknown script exits 2', () => {
  project = new Project();
  assert.equal(project.hook('run-hooks.mjs', '{}').status, 2);
  const missing = project.hook('run-hooks.mjs', '{}', 'no-such-hook.mjs');
  assert.equal(missing.status, 2);
  assert.match(missing.output, /no hook script found/);
});
