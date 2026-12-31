// The cases of the Hook Scripts Check spec, run against the base script as the first line of a git hook.
import assert from 'node:assert/strict';
import { chmodSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const CHECK = fileURLToPath(new URL('../../tools/scripts/hook-scripts-check.mjs', import.meta.url));
const FIRST = `node "${CHECK}" "$0" || exit 1`;
const packageWith = (...names) => JSON.stringify({ scripts: Object.fromEntries(names.map((name) => [name, 'node -e 0'])) });

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

// A project whose worktrees all run the hooks of its main checkout.
function setUp(hook, scripts) {
  project = new Project();
  project.commit({ 'package.json': packageWith(...scripts), 'hooks/pre-commit': hook });
  chmodSync(join(project.root, 'hooks/pre-commit'), 0o755);
  project.git('config', 'core.hooksPath', join(project.root, 'hooks'));
  project.git('worktree', 'add', '-q', '-b', 'side', '.worktrees/one');
}
function commitIn(folder) {
  const { status, stdout, stderr } = spawnSync('git', ['commit', '-q', '--allow-empty', '-m', 'x'], { cwd: join(project.root, folder), encoding: 'utf8' });
  return { status, output: `${stdout}${stderr}` };
}

test('a commit on a branch that lacks the script of a new hook line says so, and goes through after its rebase', () => {
  setUp(`#!/bin/sh\n${FIRST}\nnpm run --silent lint || exit 1\n`, ['lint']);
  assert.equal(commitIn('.worktrees/one').status, 0);
  project.write('hooks/pre-commit', `#!/bin/sh\n${FIRST}\nnpm run --silent lint || exit 1\nnpm run --silent check:doors || exit 1\n`);
  project.write('package.json', packageWith('lint', 'check:doors'));
  project.git('add', '-A', '--', 'hooks', 'package.json');
  project.git('commit', '-q', '-m', 'a new line');
  const refused = commitIn('.worktrees/one');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /check:doors[\s\S]*git rebase main/);
  assert.doesNotMatch(refused.output, /\blint\b/);
  const [, saves, brings] = refused.output.match(/^ {2}(git add .*)\n {2}(git reset .*)$/m);
  project.write('.worktrees/one/door.js', 'open\n');
  const steps = `${saves} && ${brings}`.replaceAll('<scratch folder>', join(project.root, '.git'));
  const done = spawnSync('sh', ['-c', steps], { cwd: join(project.root, '.worktrees/one'), encoding: 'utf8' });
  assert.equal(done.status, 0, done.stderr);
  assert.equal(readFileSync(join(project.root, '.worktrees/one/door.js'), 'utf8'), 'open\n', 'the change came along');
  const rebased = commitIn('.worktrees/one');
  assert.equal(rebased.status, 0, rebased.output);
});

test('every way of calling a script is read, and what is no call is not', () => {
  setUp('#!/bin/sh\n', ['lint', 'test']);
  const missing = (text) => {
    project.write('hook', text);
    return project.run('hook-scripts-check.mjs', 'hook');
  };
  for (const line of ['npm run gone', 'npm run -s gone -- --staged', 'npm run gone --silent', 'npm run-script gone', 'pnpm run gone', 'yarn run gone', 'npm run lint && npm run gone', 'if npm run gone; then ls; fi', 'npm start']) {
    const { status, output } = missing(`#!/bin/sh\n${line}\n`);
    assert.equal(status, 1, line);
    assert.match(output, line === 'npm start' ? /start/ : /gone/);
  }
  for (const line of ['npm run lint', 'npm test', '# npm run gone', 'echo "npm run gone"', 'npm run --if-present gone', 'npm run "$1"', 'npm --prefix app run gone', 'cd app && npm run gone', 'npx gone', 'node gone.mjs']) {
    const { status, output } = missing(`#!/bin/sh\n${line}\n`);
    assert.equal(status, 0, `${line}: ${output}`);
  }
});

test('the branch that holds the hook line itself gets the script to add, and a missing file says so', () => {
  setUp('#!/bin/sh\n', ['lint']);
  project.write('hook', 'npm run gone\n');
  const { status, output } = project.run('hook-scripts-check.mjs', 'hook');
  assert.equal(status, 1);
  assert.match(output, /gone[\s\S]*package\.json/);
  assert.doesNotMatch(output, /rebase/);
  assert.equal(project.run('hook-scripts-check.mjs').status, 2);
  assert.equal(project.run('hook-scripts-check.mjs', 'no-such-hook').status, 2);
});
